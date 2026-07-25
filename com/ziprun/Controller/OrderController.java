package com.ziprun.Controller;
import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.ziprun.dto.CreateOrderRequest;
import com.ziprun.dto.OrderResponse;
import com.ziprun.enums.OrderStatus;
import com.ziprun.service.OrderService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/orders")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class OrderController {

    private final OrderService service = new OrderService();

    @PostMapping
    public OrderResponse create(
            @Valid @RequestBody CreateOrderRequest request){

        return service.createOrder(request);
    }

    @GetMapping
    public List<OrderResponse> getOrders(
            @RequestParam(required = false)
            OrderStatus status){

        return service.getOrders(status);
    }
}