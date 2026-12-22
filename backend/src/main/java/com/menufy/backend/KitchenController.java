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

    public KitchenController(OrderService orderService) {
        this.orderService = orderService;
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
}