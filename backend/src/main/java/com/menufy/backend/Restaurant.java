package com.menufy.backend;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "restaurant")
public class Restaurant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String slug;
    private String name;
    private String address;
    private String coverImageUrl;

    public Restaurant() {}

    public Integer getId() { return id; }
    public String getSlug() { return slug; }
    public String getName() { return name; }
    public String getAddress() { return address; }
    public String getCoverImageUrl() { return coverImageUrl; }
}