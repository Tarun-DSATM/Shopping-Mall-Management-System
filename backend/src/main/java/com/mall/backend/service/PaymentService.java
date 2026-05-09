package com.mall.backend.service;

import com.mall.backend.dto.*;
import com.mall.backend.entity.Payment;
import com.mall.backend.repository.PaymentRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.HexFormat;

@Slf4j
@Service
public class PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * Create Razorpay Order
     */
    public PaymentOrderResponse createOrder(PaymentOrderRequest request) {
        try {
            RazorpayClient client = new RazorpayClient(razorpayKeyId, razorpayKeySecret);

            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", request.getAmount().multiply(new BigDecimal("100")).longValue()); // Convert to paise
            orderRequest.put("currency", request.getCurrency());
            orderRequest.put("receipt", request.getReceipt());

            Order order = client.Orders.create(orderRequest);

            log.info("Razorpay Order Created: {}", order.get("id"));

            return PaymentOrderResponse.builder()
                    .orderId(order.get("id").toString())
                    .keyId(razorpayKeyId)
                    .message("Order created successfully")
                    .build();

        } catch (Exception e) {
            log.error("Error creating Razorpay order", e);
            throw new RuntimeException("Failed to create order: " + e.getMessage());
        }
    }

    /**
     * Verify Razorpay Payment Signature
     */
    public PaymentVerificationResponse verifyPayment(PaymentVerificationRequest request) {
        try {
            // Verify signature
            String signature = verifySignature(
                    request.getRazorpayOrderId(),
                    request.getRazorpayPaymentId(),
                    request.getRazorpaySignature()
            );

            if (!signature.equals(request.getRazorpaySignature())) {
                log.error("Invalid payment signature");
                return PaymentVerificationResponse.builder()
                        .success(false)
                        .message("Invalid payment signature")
                        .status("FAILED")
                        .build();
            }

            // Save payment to database
            Payment payment = Payment.builder()
                    .orderId(request.getRazorpayOrderId())
                    .paymentId(request.getRazorpayPaymentId())
                    .signature(request.getRazorpaySignature())
                    .userId(request.getOrderDetails().getUserId())
                    .amount(request.getOrderDetails().getTotalAmount())
                    .currency("INR")
                    .status("SUCCESS")
                    .customerName(request.getOrderDetails().getCustomer().getFullName())
                    .customerEmail(request.getOrderDetails().getCustomer().getEmail())
                    .customerPhone(request.getOrderDetails().getCustomer().getPhone())
                    .customerAddress(request.getOrderDetails().getCustomer().getAddress())
                    .customerCity(request.getOrderDetails().getCustomer().getCity())
                    .customerState(request.getOrderDetails().getCustomer().getState())
                    .customerPostalCode(request.getOrderDetails().getCustomer().getPostalCode())
                    .orderItems(objectMapper.writeValueAsString(request.getOrderDetails().getItems()))
                    .createdAt(LocalDateTime.now())
                    .updatedAt(LocalDateTime.now())
                    .build();

            Payment savedPayment = paymentRepository.save(payment);
            log.info("Payment verified and saved with ID: {}", savedPayment.getId());

            return PaymentVerificationResponse.builder()
                    .success(true)
                    .message("Payment verified successfully")
                    .orderId(savedPayment.getId())
                    .paymentId(request.getRazorpayPaymentId())
                    .status("SUCCESS")
                    .build();

        } catch (Exception e) {
            log.error("Error verifying payment", e);
            return PaymentVerificationResponse.builder()
                    .success(false)
                    .message("Payment verification failed: " + e.getMessage())
                    .status("FAILED")
                    .build();
        }
    }

    /**
     * Verify Razorpay Signature using HMAC-SHA256
     */
    private String verifySignature(String orderId, String paymentId, String signature) {
        try {
            String data = orderId + "|" + paymentId;
            Mac hmacSha256 = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKey = new SecretKeySpec(razorpayKeySecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            hmacSha256.init(secretKey);
            byte[] hash = hmacSha256.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (Exception e) {
            log.error("Error verifying signature", e);
            throw new RuntimeException("Signature verification failed");
        }
    }

    /**
     * Get Payment by Order ID
     */
    public Payment getPaymentByOrderId(String orderId) {
        return paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new RuntimeException("Payment not found for order: " + orderId));
    }

    /**
     * Get Payments by User ID
     */
    public java.util.List<Payment> getPaymentsByUserId(Long userId) {
        return paymentRepository.findByUserId(userId);
    }
}
