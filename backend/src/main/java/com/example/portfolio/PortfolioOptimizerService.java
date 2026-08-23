package com.example.portfolio;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

@Service
public class PortfolioOptimizerService {

    public OptimizationResponse optimize(List<Asset> assets, int budget) {
        OptimizationResult dp = runDp(assets, budget);
        OptimizationResult fast = runFast(assets, budget);
        OptimizationResult safe = runSafe(assets, budget);

        return new OptimizationResponse(dp, fast, safe);
    }

    private OptimizationResult buildResult(List<Integer> selectedIndices, List<Asset> allAssets, String metricBadge) {
        double profit = 0;
        double cost = 0;
        List<String> names = new ArrayList<>();

        if (selectedIndices.isEmpty()) {
            names.add("None");
        } else {
            for (int idx : selectedIndices) {
                Asset asset = allAssets.get(idx);
                profit += asset.getExpectedReturn();
                cost += asset.getPrice();
                names.add(asset.getName());
            }
        }

        return new OptimizationResult(profit, cost, names, metricBadge);
    }

    private interface Algorithm {
        List<Integer> run();
    }

    private OptimizationResult runDp(List<Asset> assets, int W) {
        int n = assets.size();
        if (n == 0 || W == 0) return buildResult(new ArrayList<>(), assets, "Max Profit");

        // Safeguard for DP memory
        if (W > 500000) {
            W = 500000;
        }

        int[][] dp = new int[n + 1][W + 1];
        for (int i = 0; i < n; i++) {
            Asset asset = assets.get(i);
            int weight = asset.getPrice();
            int value = asset.getExpectedReturn();

            for (int j = 1; j <= W; j++) {
                if (weight <= j) {
                    dp[i + 1][j] = Math.max(dp[i][j], dp[i][j - weight] + value);
                } else {
                    dp[i + 1][j] = dp[i][j];
                }
            }
        }

        int res = dp[n][W];
        int remW = W;
        List<Integer> selected = new ArrayList<>();

        for (int i = n; i > 0; i--) {
            if (res <= 0) break;
            if (res != dp[i - 1][remW]) {
                selected.add(i - 1);
                Asset asset = assets.get(i - 1);
                res -= asset.getExpectedReturn();
                remW -= asset.getPrice();
            }
        }

        // Reverse to match original behavior
        List<Integer> reversed = new ArrayList<>();
        for (int i = selected.size() - 1; i >= 0; i--) {
            reversed.add(selected.get(i));
        }
        return buildResult(reversed, assets, "Max Profit");
    }

    private OptimizationResult runFast(List<Asset> assets, int W) {
        List<Integer> indices = IntStream.range(0, assets.size()).boxed().collect(Collectors.toList());
        
        // Sort by returnTime ascending
        indices.sort(Comparator.comparingInt(i -> assets.get(i).getReturnTime()));

        List<Integer> selected = new ArrayList<>();
        int currentW = 0;
        double totalTime = 0;
        for (int i : indices) {
            int weight = assets.get(i).getPrice();
            if (currentW + weight <= W) {
                selected.add(i);
                currentW += weight;
                totalTime += assets.get(i).getReturnTime();
            }
        }
        
        selected.sort(Integer::compareTo);
        
        String badge = "None";
        if (!selected.isEmpty()) {
            double avgTime = totalTime / selected.size();
            badge = String.format("Avg Return: %.1f mo", avgTime);
        }
        return buildResult(selected, assets, badge);
    }

    private OptimizationResult runSafe(List<Asset> assets, int W) {
        List<Integer> indices = IntStream.range(0, assets.size()).boxed().collect(Collectors.toList());
        
        // Sort by riskLevel ascending
        indices.sort(Comparator.comparingInt(i -> assets.get(i).getRiskLevel()));

        List<Integer> selected = new ArrayList<>();
        int currentW = 0;
        double totalRisk = 0;
        for (int i : indices) {
            int weight = assets.get(i).getPrice();
            if (currentW + weight <= W) {
                selected.add(i);
                currentW += weight;
                totalRisk += assets.get(i).getRiskLevel();
            }
        }

        selected.sort(Integer::compareTo);
        
        String badge = "None";
        if (!selected.isEmpty()) {
            double avgRisk = totalRisk / selected.size();
            badge = String.format("Avg Risk: %.1f", avgRisk);
        }
        return buildResult(selected, assets, badge);
    }
}
