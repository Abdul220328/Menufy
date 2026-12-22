package com.menufy.backend;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerOrderRepository extends JpaRepository<CustomerOrder, Integer> {
    List<CustomerOrder> findByRestaurantIdAndStatusInOrderByCreatedAtAsc(
        Integer restaurantId, List<String> statuses);
}