package com.menufy.backend;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderDto(
        Integer id,
        String status,
        Integer tableNumber,
        Instant createdAt,
        List<OrderItemDto> items,
        BigDecimal total) {
}