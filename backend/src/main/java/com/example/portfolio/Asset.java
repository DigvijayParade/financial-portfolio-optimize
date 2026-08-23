package com.example.portfolio;

public class Asset {
    private String name;
    private int price;
    private int expectedReturn;
    private int returnTime; // in months
    private int riskLevel;  // 1 to 10

    public Asset(String name, int price, int expectedReturn, int returnTime, int riskLevel) {
        this.name = name;
        this.price = price;
        this.expectedReturn = expectedReturn;
        this.returnTime = returnTime;
        this.riskLevel = riskLevel;
    }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public int getPrice() { return price; }
    public void setPrice(int price) { this.price = price; }

    public int getExpectedReturn() { return expectedReturn; }
    public void setExpectedReturn(int expectedReturn) { this.expectedReturn = expectedReturn; }

    public int getReturnTime() { return returnTime; }
    public void setReturnTime(int returnTime) { this.returnTime = returnTime; }

    public int getRiskLevel() { return riskLevel; }
    public void setRiskLevel(int riskLevel) { this.riskLevel = riskLevel; }
}
