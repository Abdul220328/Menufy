package com.menufy.backend;

public record OrderChangedEvent(Integer restaurantId, Integer orderId) {
}