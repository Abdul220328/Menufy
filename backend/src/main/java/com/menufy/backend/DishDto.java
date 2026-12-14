package com.menufy.backend;

import java.math.BigDecimal;

public record DishDto(
        Integer id,
        String name,
        String description,
        BigDecimal price,
        String imageUrl,
        Boolean isVeg,
        Boolean isAvailable,
        Integer prepTime) {
}