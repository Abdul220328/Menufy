package com.menufy.backend;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HelloController {

    @GetMapping("/hello")
    public String hello() {
        return "Hello from Menufy!";
    }

    @GetMapping("/dishes")
    public List<DishDto> dishes() {
    return List.of(
        new DishDto("Paneer Tikka", 220.0),
        new DishDto("Chicken Biryani", 300.0)
    );
}
}