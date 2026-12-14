package com.menufy.backend;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "category")
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private Integer restaurantId;
    private String name;

    public Category() {}

    public Integer getId() { return id; }
    public Integer getRestaurantId() { return restaurantId; }
    public String getName() { return name; }
}