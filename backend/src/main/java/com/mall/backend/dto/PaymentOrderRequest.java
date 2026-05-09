package com.mall.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PaymentOrderRequest {
    private BigDecimal amount;
    private String currency;
    private String receipt;
    private String customerEmail;
    private String customerPhone;
}
