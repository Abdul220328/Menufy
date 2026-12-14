package com.menufy.backend;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DishController {

    private final DishRepository dishRepository;

    public DishController(DishRepository dishRepository) {
        this.dishRepository = dishRepository;
    }

    @GetMapping("/dishes")
    public List<Dish> getDishes() {
        return dishRepository.findAll();
    }

    @GetMapping("/dishes/{id}")
    public Dish getDish(@PathVariable Integer id) {
        return dishRepository.findById(id).orElse(null);
    }
}