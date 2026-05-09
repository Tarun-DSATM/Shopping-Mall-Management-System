package com.mall.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.fasterxml.jackson.annotation.JsonProperty;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PaymentVerificationRequest {
    
    @JsonProperty("razorpay_order_id")
    private String razorpayOrderId;
    
    @JsonProperty("razorpay_payment_id")
    private String razorpayPaymentId;
    
    @JsonProperty("razorpay_signature")
    private String razorpaySignature;
    
    private OrderDetails orderDetails;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderDetails {
        private java.util.List<CartItem> items;
        private CustomerInfo customer;
        private java.math.BigDecimal totalAmount;
        private Long userId;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CartItem {
        private Long id;
        private String name;
        private String image;
        private String shopName;
        private java.math.BigDecimal price;
        private Integer quantity;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CustomerInfo {
        private String fullName;
        private String email;
        private String phone;
        private String address;
        private String city;
        private String state;
        private String postalCode;
    }
}
