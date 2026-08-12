package com.example.portfolio;

import java.util.List;

public class OptimizationResult {
    private double profit;
    private double cost;
    private List<String> rawNames;
    private double time; // milliseconds

    public OptimizationResult(double profit, double cost, List<String> rawNames, double time) {
        this.profit = profit;
        this.cost = cost;
        this.rawNames = rawNames;
        this.time = time;
    }

    public double getProfit() { return profit; }
    public void setProfit(double profit) { this.profit = profit; }

    public double getCost() { return cost; }
    public void setCost(double cost) { this.cost = cost; }

    public List<String> getRawNames() { return rawNames; }
    public void setRawNames(List<String> rawNames) { this.rawNames = rawNames; }

    public double getTime() { return time; }
    public void setTime(double time) { this.time = time; }
}
