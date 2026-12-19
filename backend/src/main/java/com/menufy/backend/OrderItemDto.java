package com.menufy.backend;

import java.math.BigDecimal;

public record OrderItemDto(String dishName, BigDecimal unitPrice, Integer quantity) {
}