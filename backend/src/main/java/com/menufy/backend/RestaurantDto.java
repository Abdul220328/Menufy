package com.menufy.backend;

public record RestaurantDto(
        Integer id, String slug, String name, String address, String coverImageUrl) {
}