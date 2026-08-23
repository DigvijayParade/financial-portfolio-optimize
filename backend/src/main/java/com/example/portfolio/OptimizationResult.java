package com.example.portfolio;

import java.util.List;

public class OptimizationResult {
    private double profit;
    private double cost;
    private List<String> rawNames;
    private String metricBadge;

    public OptimizationResult(double profit, double cost, List<String> rawNames, String metricBadge) {
        this.profit = profit;
        this.cost = cost;
        this.rawNames = rawNames;
        this.metricBadge = metricBadge;
    }

    public double getProfit() { return profit; }
    public void setProfit(double profit) { this.profit = profit; }

    public double getCost() { return cost; }
    public void setCost(double cost) { this.cost = cost; }

    public List<String> getRawNames() { return rawNames; }
    public void setRawNames(List<String> rawNames) { this.rawNames = rawNames; }

    public String getMetricBadge() { return metricBadge; }
    public void setMetricBadge(String metricBadge) { this.metricBadge = metricBadge; }
}
