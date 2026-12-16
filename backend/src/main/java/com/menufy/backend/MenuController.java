package com.menufy.backend;

import java.util.ArrayList;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
public class MenuController {

    private final CategoryRepository categoryRepository;
    private final DishRepository dishRepository;

    public MenuController(CategoryRepository categoryRepository, DishRepository dishRepository) {
        this.categoryRepository = categoryRepository;
        this.dishRepository = dishRepository;
    }

    @GetMapping("/menu")
    public List<MenuCategoryDto> getMenu(@RequestParam Integer restaurantId) {
        List<MenuCategoryDto> menu = new ArrayList<>();

        for (Category category : categoryRepository.findByRestaurantId(restaurantId)) {
            List<DishDto> dishes = new ArrayList<>();

            for (Dish dish : dishRepository.findByCategoryId(category.getId())) {
                dishes.add(new DishDto(
                        dish.getId(), dish.getName(), dish.getDescription(),
                        dish.getPrice(), dish.getImageUrl(), dish.getIsVeg(),
                        dish.getIsAvailable(), dish.getPrepTime()));
            }

            menu.add(new MenuCategoryDto(category.getId(), category.getName(), dishes));
        }
        return menu;
    }
}