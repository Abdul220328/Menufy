package com.menufy.backend;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class RestaurantController {

    private final RestaurantRepository restaurantRepository;

    public RestaurantController(RestaurantRepository restaurantRepository) {
        this.restaurantRepository = restaurantRepository;
    }

    @GetMapping("/restaurants/{id}")
    public RestaurantDto getRestaurant(@PathVariable Integer id) {
        return toDto(restaurantRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Restaurant not found")));
    }

    @GetMapping("/restaurants/by-slug/{slug}")
    public RestaurantDto getBySlug(@PathVariable String slug) {
        return toDto(restaurantRepository.findBySlug(slug)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Restaurant not found")));
    }

    private RestaurantDto toDto(Restaurant r) {
        return new RestaurantDto(
                r.getId(), r.getSlug(), r.getName(), r.getAddress(), r.getCoverImageUrl());
    }
}