package com.example.portfolio;

public class OptimizationResponse {
    private OptimizationResult dp;
    private OptimizationResult greedy;
    private OptimizationResult div;

    public OptimizationResponse(OptimizationResult dp, OptimizationResult greedy, OptimizationResult div) {
        this.dp = dp;
        this.greedy = greedy;
        this.div = div;
    }

    public OptimizationResult getDp() { return dp; }
    public void setDp(OptimizationResult dp) { this.dp = dp; }

    public OptimizationResult getGreedy() { return greedy; }
    public void setGreedy(OptimizationResult greedy) { this.greedy = greedy; }

    public OptimizationResult getDiv() { return div; }
    public void setDiv(OptimizationResult div) { this.div = div; }
}
