package com.repayment.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record RowRequest(
    BigDecimal principalOutstanding,
    LocalDate fromDate,
    LocalDate toDate,
    BigDecimal principalPayment,
    BigDecimal rate,
    Integer dayBasis
) {}
