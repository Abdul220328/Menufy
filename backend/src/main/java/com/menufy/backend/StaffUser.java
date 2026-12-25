package com.menufy.backend;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "staff_user")
public class StaffUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private Integer restaurantId;
    private String username;
    private String passwordHash;
    private String role;
    private Boolean active;

    public StaffUser() {}

    public Integer getId() { return id; }
    public Integer getRestaurantId() { return restaurantId; }
    public String getUsername() { return username; }
    public String getPasswordHash() { return passwordHash; }
    public String getRole() { return role; }
    public Boolean getActive() { return active; }
}