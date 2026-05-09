package com.mall.backend.controller;

import com.mall.backend.dto.*;
import com.mall.backend.service.PaymentService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/payment")
@CrossOrigin(origins = "*")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    /**
     * Create Razorpay Order
     */
    @PostMapping("/create-order")
    public ResponseEntity<PaymentOrderResponse> createOrder(@RequestBody PaymentOrderRequest request) {
        log.info("Creating payment order for amount: {}", request.getAmount());
        try {
            PaymentOrderResponse response = paymentService.createOrder(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error creating payment order", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(PaymentOrderResponse.builder()
                            .message("Failed to create order: " + e.getMessage())
                            .build());
        }
    }

    /**
     * Verify Payment
     */
    @PostMapping("/verify-payment")
    public ResponseEntity<PaymentVerificationResponse> verifyPayment(@RequestBody PaymentVerificationRequest request) {
        log.info("Verifying payment for order: {}", request.getRazorpayOrderId());
        try {
            PaymentVerificationResponse response = paymentService.verifyPayment(request);
            if (response.getSuccess()) {
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }
        } catch (Exception e) {
            log.error("Error verifying payment", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(PaymentVerificationResponse.builder()
                            .success(false)
                            .message("Payment verification failed: " + e.getMessage())
                            .status("FAILED")
                            .build());
        }
    }

    /**
     * Get Payment by Order ID
     */
    @GetMapping("/order/{orderId}")
    public ResponseEntity<ApiResponse> getPaymentByOrderId(@PathVariable String orderId) {
        log.info("Fetching payment for order: {}", orderId);
        try {
            var payment = paymentService.getPaymentByOrderId(orderId);
            return ResponseEntity.ok(ApiResponse.builder()
                    .success(true)
                    .message("Payment fetched successfully")
                    .data(payment)
                    .build());
        } catch (Exception e) {
            log.error("Error fetching payment", e);
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.builder()
                            .success(false)
                            .message("Payment not found: " + e.getMessage())
                            .build());
        }
    }

    /**
     * Get Payments by User ID
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse> getPaymentsByUserId(@PathVariable Long userId) {
        log.info("Fetching payments for user: {}", userId);
        try {
            var payments = paymentService.getPaymentsByUserId(userId);
            return ResponseEntity.ok(ApiResponse.builder()
                    .success(true)
                    .message("Payments fetched successfully")
                    .data(payments)
                    .build());
        } catch (Exception e) {
            log.error("Error fetching payments", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.builder()
                            .success(false)
                            .message("Failed to fetch payments: " + e.getMessage())
                            .build());
        }
    }
}
