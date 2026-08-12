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
        OptimizationResult dp = runAndMeasure(() -> knapsackDp(assets, budget), assets);
        OptimizationResult greedy = runAndMeasure(() -> knapsackGreedy(assets, budget), assets);
        OptimizationResult div = runAndMeasure(() -> knapsackDiversified(assets, budget), assets);

        return new OptimizationResponse(dp, greedy, div);
    }

    private OptimizationResult runAndMeasure(Algorithm algorithm, List<Asset> allAssets) {
        long start = System.nanoTime();
        List<Integer> selectedIndices = algorithm.run();
        long end = System.nanoTime();

        double timeMs = (end - start) / 1_000_000.0;
        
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

        return new OptimizationResult(profit, cost, names, timeMs);
    }

    private interface Algorithm {
        List<Integer> run();
    }

    private List<Integer> knapsackDp(List<Asset> assets, int W) {
        int n = assets.size();
        if (n == 0 || W == 0) return new ArrayList<>();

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
        return reversed;
    }

    private List<Integer> knapsackGreedy(List<Asset> assets, int W) {
        List<Integer> indices = IntStream.range(0, assets.size()).boxed().collect(Collectors.toList());
        
        indices.sort((i1, i2) -> {
            double roi1 = (double) assets.get(i1).getExpectedReturn() / assets.get(i1).getPrice();
            double roi2 = (double) assets.get(i2).getExpectedReturn() / assets.get(i2).getPrice();
            return Double.compare(roi2, roi1); // descending
        });

        List<Integer> selected = new ArrayList<>();
        int currentW = 0;
        for (int i : indices) {
            int weight = assets.get(i).getPrice();
            if (currentW + weight <= W) {
                selected.add(i);
                currentW += weight;
            }
        }
        
        selected.sort(Integer::compareTo);
        return selected;
    }

    private List<Integer> knapsackDiversified(List<Asset> assets, int W) {
        List<Integer> indices = IntStream.range(0, assets.size()).boxed().collect(Collectors.toList());
        
        indices.sort(Comparator.comparingInt((Integer i) -> assets.get(i).getPrice())); // ascending

        List<Integer> selected = new ArrayList<>();
        int currentW = 0;
        for (int i : indices) {
            int weight = assets.get(i).getPrice();
            if (currentW + weight <= W) {
                selected.add(i);
                currentW += weight;
            }
        }

        selected.sort(Integer::compareTo);
        return selected;
    }
}
