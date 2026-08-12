let profitChart = null;
let currentFile = null;
let currentAssets = [];

document.addEventListener("DOMContentLoaded", () => {
    initChart();
    setupNavigation();

    const fileInput = document.getElementById("csvFileInput");
    const budgetInput = document.getElementById("budgetInput");
    const runOptBtn = document.getElementById("runOptBtn");
    const searchInput = document.getElementById("searchInput");

    fileInput.addEventListener("change", (e) => {
        if (!e.target.files.length) return;
        currentFile = e.target.files[0];
        
        // Parse CSV locally for Asset Library view
        parseCSV(currentFile);
        
        // Run optimization
        triggerOptimization();
    });

    runOptBtn.addEventListener("click", () => {
        if (currentFile) {
            triggerOptimization();
        } else {
            alert("Please upload a CSV file first!");
        }
    });

    // Real-time search filter for Asset Library
    searchInput.addEventListener("input", (e) => {
        const query = e.target.value.trim().toLowerCase();
        
        // Automatically switch to Asset Library view if typing search
        if (query.length > 0) {
            const navAssetLibrary = document.getElementById("navAssetLibrary");
            const navDashboard = document.getElementById("navDashboard");
            const dashboardView = document.getElementById("dashboardView");
            const assetLibraryView = document.getElementById("assetLibraryView");

            navAssetLibrary.classList.add("active");
            navDashboard.classList.remove("active");
            dashboardView.style.display = "none";
            assetLibraryView.style.display = "block";
        }
        
        renderAssetTable(query);
    });
});

function setupNavigation() {
    const navDashboard = document.getElementById("navDashboard");
    const navAssetLibrary = document.getElementById("navAssetLibrary");
    const dashboardView = document.getElementById("dashboardView");
    const assetLibraryView = document.getElementById("assetLibraryView");

    navDashboard.addEventListener("click", (e) => {
        e.preventDefault();
        navDashboard.classList.add("active");
        navAssetLibrary.classList.remove("active");
        dashboardView.style.display = "block";
        assetLibraryView.style.display = "none";
    });

    navAssetLibrary.addEventListener("click", (e) => {
        e.preventDefault();
        navAssetLibrary.classList.add("active");
        navDashboard.classList.remove("active");
        dashboardView.style.display = "none";
        assetLibraryView.style.display = "block";
    });
}

async function triggerOptimization() {
    if (!currentFile) return;

    const budget = document.getElementById("budgetInput").value || 50000;
    const formData = new FormData();
    formData.append("file", currentFile);
    formData.append("budget", budget);

    try {
        const response = await fetch("/api/optimize/upload", {
            method: "POST",
            body: formData
        });

        if (response.ok) {
            const data = await response.json();
            updateDashboard(data);
            
            // Show Re-Optimize button
            document.getElementById("runOptBtn").style.display = "flex";
        } else {
            alert("Failed to optimize. Ensure your CSV has Name, Price, and ExpectedReturn headers.");
        }
    } catch (err) {
        console.error(err);
        alert("Error connecting to server.");
    }
}

function parseCSV(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        const text = e.target.result;
        const lines = text.split("\n").filter(l => l.trim() !== "");
        currentAssets = [];
        
        for (let i = 1; i < lines.length; i++) {
            const cols = lines[i].split(",");
            if (cols.length >= 3) {
                const name = cols[0].trim();
                const price = parseFloat(cols[1].trim());
                const expectedReturn = parseFloat(cols[2].trim());
                if (!isNaN(price) && !isNaN(expectedReturn)) {
                    currentAssets.push({ name, price, expectedReturn });
                }
            }
        }
        
        renderAssetTable();
    };
    reader.readAsText(file);
}

function renderAssetTable(query = "") {
    const noAssetsMsg = document.getElementById("noAssetsMsg");
    const assetsTableContainer = document.getElementById("assetsTableContainer");
    const tbody = document.getElementById("assetsTableBody");

    if (currentAssets.length === 0) {
        noAssetsMsg.style.display = "block";
        assetsTableContainer.style.display = "none";
        return;
    }

    const filteredAssets = currentAssets.filter(asset => 
        asset.name.toLowerCase().includes(query)
    );

    if (filteredAssets.length === 0) {
        noAssetsMsg.style.display = "block";
        noAssetsMsg.innerHTML = `
            <i class="fa-solid fa-magnifying-glass" style="font-size: 48px; margin-bottom: 16px;"></i>
            <p>No assets found matching "${query}".</p>
        `;
        assetsTableContainer.style.display = "none";
        return;
    }

    noAssetsMsg.style.display = "none";
    assetsTableContainer.style.display = "block";

    tbody.innerHTML = filteredAssets.map((asset, idx) => {
        const roi = (asset.expectedReturn / asset.price).toFixed(2);
        return `
            <tr>
                <td>${idx + 1}</td>
                <td><strong>${asset.name}</strong></td>
                <td>₹${asset.price.toLocaleString('en-IN')}</td>
                <td>₹${asset.expectedReturn.toLocaleString('en-IN')}</td>
                <td><span class="badge-green">${roi}x</span></td>
            </tr>
        `;
    }).join("");
}

function initChart() {
    const ctx = document.getElementById('profitChart').getContext('2d');
    
    profitChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['DP Optimal', 'Greedy ROI', 'Diversified'],
            datasets: [{
                label: 'Expected Profit (₹)',
                data: [0, 0, 0],
                backgroundColor: [
                    '#6B21A8',
                    '#8B5CF6',
                    '#F59E0B'
                ],
                borderRadius: 8,
                barPercentage: 0.5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return '₹' + context.parsed.y.toLocaleString();
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: '#F3F4F6' },
                    border: { display: false },
                    ticks: {
                        callback: function(value) { return '₹' + value.toLocaleString(); },
                        color: '#6B7280'
                    }
                },
                x: {
                    grid: { display: false },
                    border: { display: false },
                    ticks: { color: '#6B7280', font: { weight: 600 } }
                }
            }
        }
    });
}

function updateDashboard(data) {
    const fmt = (num) => Number(num).toLocaleString('en-IN');
    
    // DP Card
    document.getElementById("dpProfit").innerText = '₹' + fmt(data.dp.profit);
    document.getElementById("dpCost").innerText = '₹' + fmt(data.dp.cost);
    document.getElementById("dpTime").innerText = '+' + data.dp.time.toFixed(2) + 'ms';
    
    // Greedy Card
    document.getElementById("greedyProfit").innerText = '₹' + fmt(data.greedy.profit);
    document.getElementById("greedyCost").innerText = '₹' + fmt(data.greedy.cost);
    document.getElementById("greedyTime").innerText = '+' + data.greedy.time.toFixed(2) + 'ms';
    
    // Diversified Card
    document.getElementById("divProfit").innerText = '₹' + fmt(data.div.profit);
    document.getElementById("divCost").innerText = '₹' + fmt(data.div.cost);
    document.getElementById("divTime").innerText = '+' + data.div.time.toFixed(2) + 'ms';
    
    // Chart
    profitChart.data.datasets[0].data = [
        data.dp.profit,
        data.greedy.profit,
        data.div.profit
    ];
    profitChart.update();
}
