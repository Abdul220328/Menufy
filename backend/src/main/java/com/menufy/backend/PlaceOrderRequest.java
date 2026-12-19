package com.menufy.backend;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record PlaceOrderRequest(
        @NotNull Integer restaurantId,
        @NotNull Integer tableNumber,
        @NotEmpty @Valid List<Line> items) {

    public record Line(
            @NotNull Integer dishId,
            @NotNull @Min(1) @Max(20) Integer quantity) {
    }
}