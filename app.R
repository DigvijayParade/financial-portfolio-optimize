# app.R
library(shiny)
library(bslib)
library(ggplot2)

# ==========================================
# 1. IN-MEMORY DATA GENERATION
# ==========================================
set.seed(123)
n_assets <- 25
assets_df <- data.frame(
  Name = paste0("Asset-", LETTERS[1:n_assets]),
  Price = sample(seq(500, 2500, by=50), n_assets, replace = TRUE),
  ExpectedReturn = sample(seq(200, 800, by=10), n_assets, replace = TRUE)
)

# ==========================================
# 2. ALGORITHMS
# ==========================================
knapsack_dp <- function(weights, values, W) {
  n <- length(weights)
  if (n == 0 || W == 0) return(integer(0))
  
  # Safeguard for DP: if W is extremely large, cap it to prevent memory crash (38GB allocation etc.)
  if (W > 500000) {
    W <- 500000
  }
  
  dp <- matrix(0, nrow = n + 1, ncol = W + 1)
  for (i in 1:n) {
    for (j in 1:(W + 1)) {
      cap <- j - 1
      if (weights[i] <= cap) {
        dp[i + 1, j] <- max(dp[i, j], dp[i, j - weights[i]] + values[i])
      } else {
        dp[i + 1, j] <- dp[i, j]
      }
    }
  }
  
  res <- dp[n + 1, W + 1]
  rem_W <- W
  selected <- c()
  for (i in n:1) {
    if (res <= 0) break
    if (res != dp[i, rem_W + 1]) {
      selected <- c(selected, i)
      res <- res - values[i]
      rem_W <- rem_W - weights[i]
    }
  }
  return(rev(selected))
}

knapsack_greedy <- function(weights, values, W) {
  roi <- values / weights
  order_idx <- order(roi, decreasing = TRUE)
  selected <- c()
  current_w <- 0
  for (i in order_idx) {
    if (current_w + weights[i] <= W) {
      selected <- c(selected, i)
      current_w <- current_w + weights[i]
    }
  }
  return(sort(selected))
}

knapsack_diversified <- function(weights, values, W) {
  order_idx <- order(weights, decreasing = FALSE)
  selected <- c()
  current_w <- 0
  for (i in order_idx) {
    if (current_w + weights[i] <= W) {
      selected <- c(selected, i)
      current_w <- current_w + weights[i]
    }
  }
  return(sort(selected))
}

# ==========================================
# 3. SHINY UI
# ==========================================
my_css <- "
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&display=swap');
body, .navbar, .bslib-page-navbar {
  font-family: 'Inter', sans-serif !important;
  background-color: #121212 !important;
}
.kpi-card {
  background-color: #1e1e1e !important;
  border: 1px solid #333333 !important;
  border-radius: 12px !important;
  box-shadow: 0 4px 12px rgba(0,0,0,0.5) !important;
  display: flex;
  flex-direction: column;
  height: 100%;
}
.kpi-header {
  padding: 15px 20px;
  border-bottom: 1px solid #333333 !important;
  font-weight: 600;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.kpi-body {
  padding: 20px;
  flex-grow: 1;
}
.badge-time {
  font-size: 0.8rem;
  font-weight: 400;
  padding: 0.5em 0.8em;
  background-color: #2a2a2a;
  border: 1px solid #444;
  color: #dddddd;
}
.asset-pill {
  font-size: 0.85rem;
  font-weight: 400;
  background-color: #2a2a2a;
  border: 1px solid #444;
  color: #e0e0e0;
  padding: 0.4em 0.8em;
  display: inline-block;
}
/* Clean Scrollbar */
::-webkit-scrollbar {
  width: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: #555;
  border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover {
  background: #777;
}
.sidebar-table-container {
  max-height: 400px;
  overflow-y: auto;
  font-size: 0.85em;
  padding-right: 10px;
}
.sidebar-table-container table {
  margin-bottom: 0 !important;
}
"

ui <- page_navbar(
  title = "Portfolio Optimization Engine",
  theme = bs_theme(bootswatch = "darkly", bg = "#121212", fg = "white", primary = "#0d6efd"),
  tags$head(tags$style(HTML(my_css))),
  
  sidebar = sidebar(
    title = "Optimization Settings",
    bg = "#1e1e1e",
    div(class = "form-group shiny-input-container w-100",
        tags$label("Total Budget (W):", class = "control-label", `for` = "budget"),
        div(class = "input-group mb-3",
            span(class = "input-group-text", "₹"),
            tags$input(id = "budget", type = "number", class = "form-control", value = 50000, min = 10000, max = 200000, step = 5000)
        )
    ),
    actionButton("run_btn", "Run Optimization", class = "btn-primary w-100 mb-3"),
    hr(),
    h5("Market Assets", class = "mb-3"),
    div(class = "sidebar-table-container",
        tableOutput("market_data")
    )
  ),
  
  nav_panel("Results Dashboard",
            # KPI Cards at TOP
            layout_columns(
              uiOutput("dp_card"),
              uiOutput("greedy_card"),
              uiOutput("div_card")
            ),
            br(),
            # Chart BELOW
            card(
              class = "kpi-card",
              style = "padding: 10px;",
              card_header("Expected Profit Comparison", style = "border-bottom: none; font-weight: 600; padding-bottom: 0; background: transparent;"),
              plotOutput("profit_plot", height = "400px")
            )
  )
)

# ==========================================
# 4. SHINY SERVER
# ==========================================
server <- function(input, output, session) {
  
  output$market_data <- renderTable({
    df <- assets_df
    colnames(df) <- c("Name", "Price (₹)", "Expected Profit (₹)")
    # Format numeric columns with big marks
    df[[2]] <- format(df[[2]], big.mark = ",")
    df[[3]] <- format(df[[3]], big.mark = ",")
    df
  }, striped = TRUE, hover = TRUE, width = "100%", align = "lrr", spacing = "s", bordered = FALSE)
  
  sim_results <- reactiveVal(NULL)
  
  observeEvent(input$run_btn, {
    req(input$budget)
    W <- input$budget
    w <- assets_df$Price
    v <- assets_df$ExpectedReturn
    
    run_and_measure <- function(func) {
      start <- Sys.time()
      sel <- func(w, v, W)
      end <- Sys.time()
      
      time_ms <- as.numeric(difftime(end, start, units = "secs")) * 1000
      profit <- sum(v[sel])
      cost <- sum(w[sel])
      names <- if(length(sel) > 0) assets_df$Name[sel] else "None"
      
      list(profit = profit, cost = cost, raw_names = names, time = time_ms)
    }
    
    res <- list(
      dp = run_and_measure(knapsack_dp),
      greedy = run_and_measure(knapsack_greedy),
      div = run_and_measure(knapsack_diversified)
    )
    
    sim_results(res)
  }, ignoreNULL = FALSE) 
  
  output$profit_plot <- renderPlot({
    req(sim_results())
    res <- sim_results()
    
    df <- data.frame(
      Strategy = factor(c("DP Optimal", "Greedy ROI", "Diversified"), 
                        levels = c("DP Optimal", "Greedy ROI", "Diversified")),
      Profit = c(res$dp$profit, res$greedy$profit, res$div$profit)
    )
    
    ggplot(df, aes(x = Strategy, y = Profit, fill = Strategy)) +
      geom_col(width = 0.5) +
      geom_text(aes(label = paste0("₹", format(Profit, big.mark = ","))), vjust = -0.8, color = "white", size = 6, fontface = "bold", family = "sans") +
      scale_fill_manual(values = c("DP Optimal" = "#10b981", 
                                   "Greedy ROI" = "#06b6d4", 
                                   "Diversified" = "#f59e0b")) +
      scale_y_continuous(expand = expansion(mult = c(0, 0.15)), labels = function(x) paste0("₹", format(x, big.mark = ",", scientific = FALSE))) +
      theme_minimal(base_size = 14) +
      theme(
        plot.background = element_rect(fill = "#1e1e1e", color = NA),
        panel.background = element_rect(fill = "#1e1e1e", color = NA),
        text = element_text(color = "white", family = "sans"),
        axis.text = element_text(color = "white", size = 12),
        panel.grid.major.y = element_line(color = "#333333"),
        panel.grid.major.x = element_blank(),
        panel.grid.minor = element_blank(),
        legend.position = "none"
      ) +
      labs(y = "Total Expected Profit (₹)", x = NULL)
  })
  
  format_assets_badges <- function(asset_names) {
    if (length(asset_names) == 0 || asset_names[1] == "None") {
      return("<span class='text-muted' style='font-size: 0.9em;'>None</span>")
    }
    badges <- sapply(asset_names, function(name) {
      paste0("<span class='badge rounded-pill asset-pill'>", name, "</span>")
    })
    paste(badges, collapse = "")
  }
  
  format_kpi_card <- function(title_str, badge_str, title_color, res_item) {
    asset_badges <- format_assets_badges(res_item$raw_names)
    
    HTML(paste0(
      "<div class='kpi-card'>",
        "<div class='kpi-header' style='align-items: center;'>",
          "<div>",
            "<span style='color: ", title_color, "; font-size: 1.15em; font-weight: 700; margin-right: 8px;'>", title_str, "</span>",
            "<span class='badge bg-secondary' style='font-size: 0.75em; font-weight: 500; opacity: 0.9;'>", badge_str, "</span>",
          "</div>",
          "<span class='badge rounded-pill badge-time'>", sprintf("%.3f", res_item$time), " ms</span>",
        "</div>",
        "<div class='kpi-body'>",
          "<h1 style='font-weight: 800; font-size: 2.4rem; margin-top: 0; margin-bottom: 0.2em; color: #ffffff;'>₹", format(res_item$profit, big.mark = ","), "</h1>",
          "<p style='color: #aaaaaa; font-size: 0.95em; margin-bottom: 1.2em;'>Budget Spent: ₹", format(res_item$cost, big.mark = ","), "</p>",
          "<div style='display: flex; flex-wrap: wrap; gap: 6px;'>",
            asset_badges,
          "</div>",
        "</div>",
      "</div>"
    ))
  }
  
  output$dp_card <- renderUI({ req(sim_results()); format_kpi_card("DP Optimal", "Exact Best (DP)", "#10b981", sim_results()$dp) })
  output$greedy_card <- renderUI({ req(sim_results()); format_kpi_card("Greedy ROI", "Fast Approximation (Greedy)", "#06b6d4", sim_results()$greedy) })
  output$div_card <- renderUI({ req(sim_results()); format_kpi_card("Diversified", "Balanced Mix", "#f59e0b", sim_results()$div) })
}

shinyApp(ui, server)
