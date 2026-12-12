package com.menufy.backend;

public class DishDto {
    private String name;
    private double price;

    public DishDto(String name, double price) {
        this.name = name;
        this.price = price;
    }

    public String getName() { return name; }
    public double getPrice() { return price; }
}