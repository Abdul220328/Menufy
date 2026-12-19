package com.menufy.backend;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;

@Entity
@Table(name = "order_item")
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id")
    private CustomerOrder order;

    private Integer dishId;
    private String dishName;
    private BigDecimal unitPrice;
    private Integer quantity;

    public OrderItem() {}

    public OrderItem(Integer dishId, String dishName, BigDecimal unitPrice, Integer quantity) {
        this.dishId = dishId;
        this.dishName = dishName;
        this.unitPrice = unitPrice;
        this.quantity = quantity;
    }

    public Integer getId() { return id; }
    public CustomerOrder getOrder() { return order; }
    public Integer getDishId() { return dishId; }
    public String getDishName() { return dishName; }
    public BigDecimal getUnitPrice() { return unitPrice; }
    public Integer getQuantity() { return quantity; }

    public void setOrder(CustomerOrder order) { this.order = order; }
}