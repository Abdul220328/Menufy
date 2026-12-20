package com.menufy.backend;

import java.math.BigDecimal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {

    private final DiningTableRepository tableRepository;
    private final DishRepository dishRepository;
    private final CustomerOrderRepository orderRepository;

    public OrderService(DiningTableRepository tableRepository,
                        DishRepository dishRepository,
                        CustomerOrderRepository orderRepository) {
        this.tableRepository = tableRepository;
        this.dishRepository = dishRepository;
        this.orderRepository = orderRepository;
    }
    @Transactional
    public OrderDto placeOrder(PlaceOrderRequest request) {
        DiningTable table = tableRepository
                .findByRestaurantIdAndTableNumber(request.restaurantId(), request.tableNumber())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Table not found"));

        CustomerOrder order = new CustomerOrder(request.restaurantId(), table.getId());

        for (PlaceOrderRequest.Line line : request.items()) {
            Dish dish = dishRepository.findById(line.dishId())
                    .filter(d -> d.getRestaurantId().equals(request.restaurantId()))
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Dish not found: " + line.dishId()));

            if (!Boolean.TRUE.equals(dish.getIsAvailable())) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT, dish.getName() + " is not available right now");
            }

            order.addItem(new OrderItem(
                    dish.getId(), dish.getName(), dish.getPrice(), line.quantity()));
        }

        CustomerOrder saved = orderRepository.save(order);
        return toDto(saved, table.getTableNumber());
    }
    @Transactional(readOnly = true)
public OrderDto getOrder(Integer id) {
    CustomerOrder order = orderRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Order not found"));

    DiningTable table = tableRepository.findById(order.getDiningTableId())
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Table not found"));

    return toDto(order, table.getTableNumber());
}

    private OrderDto toDto(CustomerOrder order, Integer tableNumber) {
        List<OrderItemDto> items = order.getItems().stream()
                .map(i -> new OrderItemDto(i.getDishName(), i.getUnitPrice(), i.getQuantity()))
                .toList();

        BigDecimal total = order.getItems().stream()
                .map(i -> i.getUnitPrice().multiply(BigDecimal.valueOf(i.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new OrderDto(order.getId(), order.getStatus(), tableNumber,
                order.getCreatedAt(), items, total);
    }
}