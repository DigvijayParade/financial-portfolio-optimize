let currentFile = null;
let currentAssets = [];

document.addEventListener("DOMContentLoaded", () => {
    setupNavigation();

    const fileInput = document.getElementById("csvFileInput");
    const budgetInput = document.getElementById("budgetInput");
    const runOptBtn = document.getElementById("runOptBtn");
    const searchInput = document.getElementById("searchInput");

    fileInput.addEventListener("change", (e) => {
        if (!e.target.files.length) return;
        currentFile = e.target.files[0];
        parseCSV(currentFile);
        triggerOptimization();
    });

    runOptBtn.addEventListener("click", () => {
        if (currentFile) {
            triggerOptimization();
        } else {
            alert("Please upload a CSV file first!");
        }
    });

    searchInput.addEventListener("input", (e) => {
        const query = e.target.value.trim().toLowerCase();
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

    // ── Download Sample CSV ──────────────────────────────────────────────────
    document.getElementById("downloadSampleBtn").addEventListener("click", () => {
        const sampleData = [
            "Name,Price,ExpectedReturn,ReturnTime,RiskLevel",
            "Tech Stock A,100,15,24,6",
            "Govt Bond B,200,22,60,1",
            "Real Estate Fund C,300,45,36,4",
            "Index Fund D,150,20,12,3",
            "Crypto Asset E,50,12,3,9",
            "High Yield Bond F,250,35,48,7",
            "Blue Chip Stock G,120,10,24,2",
            "Startup Equity H,80,25,60,8",
            "Gold ETF I,180,18,12,3",
            "Corporate Bond J,220,28,36,5",
            "Emerging Market K,140,24,24,6",
            "Dividend Stock L,95,11,12,2",
            "Venture Capital M,400,65,72,10",
            "Silver Commodity N,70,9,6,4",
            "Green Energy O,110,17,36,5",
            "AI Tech Firm P,130,22,18,7",
            "Healthcare Fund Q,160,19,24,3",
            "Retail Chain R,85,8,12,4",
            "Auto Manufacturer S,210,26,48,5",
            "Cybersecurity T,175,23,24,6"
        ].join("\n");

        const blob = new Blob([sampleData], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "sample_assets.csv";
        a.click();
        URL.revokeObjectURL(url);
    });
});

// ── Navigation ───────────────────────────────────────────────────────────────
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

// ── Loader ───────────────────────────────────────────────────────────────────
function showLoader() {
    document.getElementById("loadingOverlay").style.display = "flex";
}
function hideLoader() {
    document.getElementById("loadingOverlay").style.display = "none";
}

// ── Optimization API Call ────────────────────────────────────────────────────
let profitChartInstance = null;

async function triggerOptimization() {
    if (!currentFile) return;

    const budget = document.getElementById("budgetInput").value || 50000;
    const formData = new FormData();
    formData.append("file", currentFile);
    formData.append("budget", budget);

    showLoader();

    try {
        const response = await fetch("/api/optimize/upload", {
            method: "POST",
            body: formData
        });

        if (response.ok) {
            const data = await response.json();
            updateDashboard(data);
            renderChart(data);
            document.getElementById("runOptBtn").style.display = "flex";
        } else {
            alert("Failed to optimize. Ensure your CSV has Name, Price, ExpectedReturn, ReturnTime, and RiskLevel headers.");
        }
    } catch (err) {
        console.error(err);
        alert("Error connecting to server.");
    } finally {
        hideLoader();
    }
}

// ── Chart.js Bar Chart ───────────────────────────────────────────────────────
function renderChart(data) {
    document.getElementById("chartSection").style.display = "flex";

    const labels = ["Maximum Profit (DP)", "Smart & Fast (Greedy)", "Play It Safe (Safe)"];
    const profits = [data.dp.profit, data.greedy.profit, data.div.profit];

    const ctx = document.getElementById("profitChart").getContext("2d");

    if (profitChartInstance) {
        profitChartInstance.destroy();
    }

    profitChartInstance = new Chart(ctx, {
        type: "bar",
        data: {
            labels: labels,
            datasets: [{
                label: "Expected Profit (₹)",
                data: profits,
                backgroundColor: ["#7C3AED", "#8B5CF6", "#A78BFA"],
                borderRadius: 10,
                borderSkipped: false,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: (ctx) => ` ₹${Number(ctx.raw).toLocaleString('en-IN')}`
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: (val) => `₹${Number(val).toLocaleString('en-IN')}`,
                        font: { size: 12 }
                    },
                    grid: { color: "#F3F4F6" }
                },
                x: {
                    grid: { display: false },
                    ticks: { font: { size: 13, weight: "600" } }
                }
            }
        }
    });
}

// ── CSV Parser ───────────────────────────────────────────────────────────────
function parseCSV(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        const text = e.target.result;
        const lines = text.split("\n").filter(l => l.trim() !== "");
        currentAssets = [];

        for (let i = 1; i < lines.length; i++) {
            const cols = lines[i].split(",");
            if (cols.length >= 5) {
                const name = cols[0].trim();
                const price = parseFloat(cols[1].trim());
                const expectedReturn = parseFloat(cols[2].trim());
                const returnTime = parseFloat(cols[3].trim());
                const riskLevel = parseFloat(cols[4].trim());

                if (!isNaN(price) && !isNaN(expectedReturn)) {
                    currentAssets.push({ name, price, expectedReturn, returnTime, riskLevel });
                }
            }
        }

        renderAssetTable();
    };
    reader.readAsText(file);
}

// ── Asset Table ──────────────────────────────────────────────────────────────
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
        let riskColor = "var(--success)";
        if (asset.riskLevel > 3) riskColor = "#F59E0B";
        if (asset.riskLevel > 6) riskColor = "#EF4444";

        return `
            <tr>
                <td>${idx + 1}</td>
                <td><strong>${asset.name}</strong></td>
                <td>₹${asset.price.toLocaleString('en-IN')}</td>
                <td>₹${asset.expectedReturn.toLocaleString('en-IN')}</td>
                <td>${asset.returnTime} mo</td>
                <td><span style="font-weight: 600; color: ${riskColor}">${asset.riskLevel} / 10</span></td>
            </tr>
        `;
    }).join("");
}

// ── Update Dashboard Cards ───────────────────────────────────────────────────
function updateDashboard(data) {
    const fmt = (num) => Number(num).toLocaleString('en-IN');

    document.getElementById("dpProfit").innerText = '₹' + fmt(data.dp.profit);
    document.getElementById("dpCost").innerText = '₹' + fmt(data.dp.cost);
    document.getElementById("dpBadge").innerText = data.dp.metricBadge;

    document.getElementById("greedyProfit").innerText = '₹' + fmt(data.greedy.profit);
    document.getElementById("greedyCost").innerText = '₹' + fmt(data.greedy.cost);
    document.getElementById("greedyBadge").innerText = data.greedy.metricBadge;

    document.getElementById("divProfit").innerText = '₹' + fmt(data.div.profit);
    document.getElementById("divCost").innerText = '₹' + fmt(data.div.cost);
    document.getElementById("divBadge").innerText = data.div.metricBadge;

    document.getElementById("selectedAssetsSection").style.display = "flex";

    const createList = (names) => names.map(n =>
        `<li><i class="fa-solid fa-check" style="color: var(--success); margin-right: 8px;"></i>${n}</li>`
    ).join("");

    document.getElementById("dpAssetList").innerHTML = createList(data.dp.rawNames || []);
    document.getElementById("greedyAssetList").innerHTML = createList(data.greedy.rawNames || []);
    document.getElementById("divAssetList").innerHTML = createList(data.div.rawNames || []);
}
