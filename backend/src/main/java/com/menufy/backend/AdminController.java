package com.menufy.backend;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class AdminController {

    private final DiningTableRepository tableRepository;

    public AdminController(DiningTableRepository tableRepository) {
        this.tableRepository = tableRepository;
    }

    @GetMapping("/admin/tables")
    public List<TableDto> tables(@RequestParam Integer restaurantId) {
        return tableRepository.findByRestaurantIdOrderByTableNumberAsc(restaurantId)
                .stream()
                .map(t -> new TableDto(t.getId(), t.getTableNumber()))
                .toList();
    }
}