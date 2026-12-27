package com.menufy.backend;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DiningTableRepository extends JpaRepository<DiningTable, Integer> {
    Optional<DiningTable> findByRestaurantIdAndTableNumber(Integer restaurantId, Integer tableNumber);
    List<DiningTable> findByRestaurantIdOrderByTableNumberAsc(Integer restaurantId);
}
