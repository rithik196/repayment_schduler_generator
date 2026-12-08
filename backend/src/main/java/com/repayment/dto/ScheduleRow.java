package com.repayment.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ScheduleRow(
    int serialNumber,
    BigDecimal principalOutstanding,
    LocalDate fromDate,
    LocalDate toDate,
    long days,
    BigDecimal principalPayment,
    BigDecimal rate,
    BigDecimal profitAmount,
    BigDecimal balance,
    BigDecimal totalDue
) {}
