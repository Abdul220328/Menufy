package com.menufy.backend;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class DishService {

    private final DishRepository dishRepository;

    public DishService(DishRepository dishRepository) {
        this.dishRepository = dishRepository;
    }

    @Transactional
    public DishDto setAvailability(Integer id, boolean available) {
        Dish dish = dishRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Dish not found"));

        dish.setIsAvailable(available);

        return new DishDto(
                dish.getId(), dish.getName(), dish.getDescription(),
                dish.getPrice(), dish.getImageUrl(), dish.getIsVeg(),
                dish.getIsAvailable(), dish.getPrepTime());
    }
}