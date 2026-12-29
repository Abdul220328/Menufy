package com.menufy.backend;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OrderService {

    private static final Map<String, List<String>> NEXT_STATUSES = Map.of(
            "PLACED", List.of("CONFIRMED", "REJECTED"),
            "CONFIRMED", List.of("PREPARING"),
            "PREPARING", List.of("READY"),
            "READY", List.of("SERVED"));

    private final DiningTableRepository tableRepository;
    private final DishRepository dishRepository;
    private final CustomerOrderRepository orderRepository;
    private final ApplicationEventPublisher events;

    public OrderService(DiningTableRepository tableRepository,
                        DishRepository dishRepository,
                        CustomerOrderRepository orderRepository,
                        ApplicationEventPublisher events) {
        this.tableRepository = tableRepository;
        this.dishRepository = dishRepository;
        this.orderRepository = orderRepository;
        this.events = events;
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
        events.publishEvent(new OrderChangedEvent(saved.getRestaurantId(), saved.getId()));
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

    @Transactional(readOnly = true)
    public List<OrderDto> listActiveOrders(Integer restaurantId) {
        List<String> active = List.of("PLACED", "CONFIRMED", "PREPARING", "READY");

        return orderRepository
                .findByRestaurantIdAndStatusInOrderByCreatedAtAsc(restaurantId, active)
                .stream()
                .map(order -> {
                    Integer tableNumber = tableRepository.findById(order.getDiningTableId())
                            .map(DiningTable::getTableNumber)
                            .orElse(null);
                    return toDto(order, tableNumber);
                })
                .toList();
    }

    @Transactional
    public OrderDto updateStatus(Integer id, String newStatus) {
        CustomerOrder order = orderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Order not found"));

        List<String> allowed = NEXT_STATUSES.getOrDefault(order.getStatus(), List.of());
        if (!allowed.contains(newStatus)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Can't move an order from " + order.getStatus() + " to " + newStatus);
        }

        order.setStatus(newStatus);
        events.publishEvent(new OrderChangedEvent(order.getRestaurantId(), order.getId()));

        Integer tableNumber = tableRepository.findById(order.getDiningTableId())
                .map(DiningTable::getTableNumber)
                .orElse(null);
        return toDto(order, tableNumber);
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