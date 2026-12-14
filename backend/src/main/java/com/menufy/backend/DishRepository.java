package com.menufy.backend;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DishRepository extends JpaRepository<Dish, Integer> {
    List<Dish> findByCategoryId(Integer categoryId);
}