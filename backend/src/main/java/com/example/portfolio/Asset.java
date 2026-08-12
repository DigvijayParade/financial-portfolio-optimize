package com.example.portfolio;

public class Asset {
    private String name;
    private int price;
    private int expectedReturn;

    public Asset(String name, int price, int expectedReturn) {
        this.name = name;
        this.price = price;
        this.expectedReturn = expectedReturn;
    }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public int getPrice() { return price; }
    public void setPrice(int price) { this.price = price; }

    public int getExpectedReturn() { return expectedReturn; }
    public void setExpectedReturn(int expectedReturn) { this.expectedReturn = expectedReturn; }
}
