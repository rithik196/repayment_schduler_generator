package com.repayment.dto;

import java.math.BigDecimal;
import java.util.List;

public record ScheduleResponse(
    String scheduleId,
    boolean saved,
    List<ScheduleRow> rows,
    BigDecimal totalPrincipalPayment,
    BigDecimal totalProfit,
    BigDecimal totalDue,
    BigDecimal closingBalance
) {}
