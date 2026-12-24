package com.menufy.backend;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class KitchenController {

    private final OrderService orderService;
    private final DishService dishService;

    public KitchenController(OrderService orderService, DishService dishService) {
        this.orderService = orderService;
        this.dishService = dishService;
    }

    @GetMapping("/kitchen/orders")
    public List<OrderDto> activeOrders(@RequestParam Integer restaurantId) {
        return orderService.listActiveOrders(restaurantId);
    }

    @PatchMapping("/kitchen/orders/{id}/status")
    public OrderDto updateStatus(@PathVariable Integer id,
                                 @Valid @RequestBody UpdateStatusRequest request) {
        return orderService.updateStatus(id, request.status());
    }

    @PatchMapping("/kitchen/dishes/{id}/availability")
    public DishDto setAvailability(@PathVariable Integer id,
                                   @Valid @RequestBody AvailabilityRequest request) {
        return dishService.setAvailability(id, request.available());
    }
}