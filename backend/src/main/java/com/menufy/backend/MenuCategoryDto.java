package com.menufy.backend;

import java.util.List;

public record MenuCategoryDto(Integer id, String name, List<DishDto> dishes) {
}