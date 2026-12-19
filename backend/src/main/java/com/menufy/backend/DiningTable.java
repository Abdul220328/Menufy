package com.menufy.backend;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "dining_table")
public class DiningTable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private Integer restaurantId;
    private Integer tableNumber;

    public DiningTable() {}

    public Integer getId() { return id; }
    public Integer getRestaurantId() { return restaurantId; }
    public Integer getTableNumber() { return tableNumber; }
}