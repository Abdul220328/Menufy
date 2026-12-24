package com.menufy.backend;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;

@Entity
@Table(name = "dish")
public class Dish {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    private Integer restaurantId;
    private Integer categoryId;
    private String name;
    private String description;
    private BigDecimal price;
    private String imageUrl;
    private Boolean isVeg;
    private Boolean isAvailable;
    private Integer prepTime;

    public Dish() {}

    public Integer  getId() { return id; }
    public Integer getRestaurantId() { return restaurantId; }
    public Integer  getCategoryId() { return categoryId; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public BigDecimal getPrice() { return price; }
    public String getImageUrl() { return imageUrl; }
    public Boolean getIsVeg() { return isVeg; }
    public Boolean getIsAvailable() { return isAvailable; }
    public Integer getPrepTime() { return prepTime; }
    public void setIsAvailable(Boolean isAvailable) { this.isAvailable = isAvailable; }
}