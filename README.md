# 📈 Financial Portfolio Optimizer

[![Spring Boot](https://img.shields.io/badge/Spring_Boot-2.7-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Java](https://img.shields.io/badge/Java-17-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://www.oracle.com/java/)
[![Apache Maven](https://img.shields.io/badge/Apache_Maven-3.8+-C71A36?style=for-the-badge&logo=apachemaven&logoColor=white)](https://maven.apache.org/)
[![Docker](https://img.shields.io/badge/Docker-Containerized-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![Live Demo](https://img.shields.io/badge/🚀%20Live%20Demo-View%20App-7C3AED?style=for-the-badge)](https://financial-portfolio-optimize.onrender.com)

<div align="center">

### 👉 [**Click Here to Try the Live Demo →**](https://financial-portfolio-optimize.onrender.com)

> ⚠️ Hosted on Render free tier — may take **~30 seconds** to wake up on first visit.

</div>

---

> A high-performance **Spring Boot** web application that optimizes financial asset allocation under budget constraints using **Knapsack Dynamic Programming**, **Greedy Heuristics**, and **Risk-Safe Strategies**.

---

## 🌟 Features

- **🚀 Spring Boot Backend**: High-performance RESTful API service handling CSV parsing, payload validation, and computational execution.
- **📂 CSV Asset Ingestion**: Drag-and-drop or upload custom financial asset datasets (`Name`, `Price`, `ExpectedReturn`).
- **🧮 Multi-Algorithmic Optimization Engine**:
  - **Dynamic Programming (0/1 Knapsack)**: Guarantees mathematically optimal portfolio returns for exact budget limits.
  - **Greedy ROI Algorithm**: Fast heuristic allocation sorting assets by Return-on-Investment ratio ($\frac{\text{Expected Return}}{\text{Price}}$).
  - **Diversified Allocation Strategy**: Maximizes the total number of distinct assets acquired within budget.
- **⚡ Execution Benchmarking**: Tracks algorithm execution time in milliseconds ($\text{ms}$), total investment cost, and cumulative expected return side-by-side.
- **🎨 Glassmorphic Modern Dashboard**: Interactive client UI built with CSS glassmorphism, fluid micro-interactions, and real-time response tables.

---

## 🏗️ Architecture & Tech Stack

```
                     ┌─────────────────────────────────────────┐
                     │          Web Browser Client             │
                     │  (HTML5, Vanilla CSS3, JavaScript ES6)  │
                     └────────────────────┬────────────────────┘
                                          │  HTTP POST /api/optimize/upload
                                          ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                            Spring Boot Backend                               │
│                                                                              │
│  ┌──────────────────────────┐    ┌────────────────────────────────────────┐  │
│  │  OptimizationController  │───>│       PortfolioOptimizerService        │  │
│  │ (Spring MVC REST API)    │    │ (DP Knapsack / Greedy / Diversified)   │  │
│  └──────────────────────────┘    └────────────────────────────────────────┘  │
│               │                                                              │
│               ▼                                                              │
│  ┌──────────────────────────┐                                                │
│  │   Apache Commons CSV     │                                                │
│  └──────────────────────────┘                                                │
└──────────────────────────────────────────────────────────────────────────────┘
```

| Layer | Technology | Description |
| :--- | :--- | :--- |
| **Backend Framework** | **Spring Boot 2.7** | Core backend engine serving REST APIs and static UI resources |
| **Language** | **Java 8+** | Object-oriented core logic and dynamic programming algorithms |
| **Build Tool** | **Apache Maven** | Dependency management and build packaging |
| **CSV Parser** | **Apache Commons CSV** | Robust file stream parsing for financial asset datasets |
| **Frontend** | **HTML5 / CSS3 / JS** | Embedded static UI with glassmorphism visual styling |

---

## 📁 Repository Structure

```
financial-portfolio-optimizer/
├── sample_assets.csv                 # Sample financial dataset for quick testing
├── app.R                             # R / Shiny reference analytics script
└── backend/                          # Spring Boot Maven application
    ├── pom.xml                       # Maven dependencies & build config
    ├── mvnw / mvnw.cmd               # Maven wrappers
    └── src/
        └── main/
            ├── java/com/example/portfolio/
            │   ├── PortfolioOptimizerApplication.java  # Main Spring Boot Launcher
            │   ├── OptimizationController.java         # REST Controller (/api/optimize)
            │   ├── PortfolioOptimizerService.java      # Algorithm engine (DP/Greedy)
            │   ├── Asset.java                          # Asset model
            │   ├── OptimizationResult.java             # Output result model
            │   └── OptimizationResponse.java           # Aggregated response model
            └── resources/
                └── static/                             # Embedded Web UI
                    ├── index.html                      # Main HTML structure
                    ├── style.css                       # Modern glassmorphism styling
                    └── app.js                          # Frontend REST API integration
```

---

## ⚙️ Local Setup & Execution Guide

### Prerequisites
- **Java JDK 8 or higher** installed (`java -version`)
- **Git** installed

### 1. Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/financial-portfolio-optimizer.git
cd financial-portfolio-optimizer
```

### 2. Run the Spring Boot Application

Navigate to the `backend` directory and run Maven:

#### On Windows (Command Prompt / PowerShell):
```powershell
cd backend
.\mvnw spring-boot:run
```

#### On Linux / macOS:
```bash
cd backend
chmod +x mvnw
./mvnw spring-boot:run
```

### 3. Open in Browser
Once Spring Boot starts up, open your web browser and navigate to:
```
http://localhost:8080
```

---

## 📊 Sample CSV Format

You can upload `sample_assets.csv` included in this repository, or create your own CSV file formatted as follows:

```csv
Name,Price,ExpectedReturn
Tech Stock A,100,15
Govt Bond B,200,22
Real Estate Fund C,300,45
Index Fund D,150,20
Crypto Asset E,50,12
High Yield Bond F,250,35
```

---

## 📡 API Reference

### Upload & Optimize Portfolio Assets

```http
POST /api/optimize/upload
```

#### Request Parameters (Multipart Form Data):
- `file`: CSV file containing columns `Name`, `Price`, `ExpectedReturn`
- `budget`: Integer (e.g. `500`)

#### Response JSON Example:
```json
{
  "dpResult": {
    "expectedReturn": 67.0,
    "totalCost": 450.0,
    "selectedAssets": ["Tech Stock A", "Real Estate Fund C"],
    "executionTimeMs": 0.42
  },
  "greedyResult": { ... },
  "diversifiedResult": { ... }
}
```

---

## 🚀 Deployment & Live Demo

To deploy your Spring Boot backend for free and link it on GitHub:

1. **Deploy to Render / Railway**:
   - Connect your GitHub repo to [Render.com](https://render.com).
   - Set **Root Directory** to `backend`.
   - Build Command: `./mvnw clean package -DskipTests`
   - Start Command: `java -jar target/portfolio-optimizer-0.0.1-SNAPSHOT.jar`
2. **Add Link to GitHub**:
   - Go to your GitHub repository $\rightarrow$ Click ⚙️ **About** on the top right.
   - Paste your live app link in the **Website** input field.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/YOUR_USERNAME/financial-portfolio-optimizer/issues).

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for details.
