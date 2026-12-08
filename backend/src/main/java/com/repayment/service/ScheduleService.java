package com.repayment.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.repayment.dto.*;
import com.repayment.entity.ScheduleEntity;
import com.repayment.repository.ScheduleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.*;
import java.time.*;
import java.util.*;
import java.time.temporal.ChronoUnit;

@Service
public class ScheduleService {
    private final ScheduleRepository repository;
    private final ObjectMapper mapper;

    public ScheduleService(ScheduleRepository repository, ObjectMapper mapper) {
        this.repository = repository; this.mapper = mapper;
    }

    @Transactional
    public ScheduleResponse createSchedule() {
        String id = UUID.randomUUID().toString();
        repository.save(new ScheduleEntity(id, false, LocalDateTime.now(), "[]"));
        return response(repository.findById(id).orElseThrow());
    }

    @Transactional
    public ScheduleResponse addRow(String id, RowRequest request) {
        ScheduleEntity entity = getEntity(id);
        if (entity.isSaved()) throw new IllegalArgumentException("This schedule has already been saved.");

        List<ScheduleRow> rows = readRows(entity);
        LocalDate fromDate;
        BigDecimal principal;
        BigDecimal rate;

        if (rows.isEmpty()) {
            principal = required(request.principalOutstanding(), "Principal Outstanding");
            fromDate = Objects.requireNonNull(request.fromDate(), "From Date is mandatory.");
            rate = required(request.rate(), "Rate");
            if (principal.compareTo(BigDecimal.ZERO) <= 0)
                throw new IllegalArgumentException("Principal Outstanding must be greater than 0.");
            if (fromDate.isBefore(LocalDate.now()))
                throw new IllegalArgumentException("From Date must be today or later.");
        } else {
            ScheduleRow previous = rows.get(rows.size() - 1);
            if (previous.balance().compareTo(BigDecimal.ZERO) == 0)
                throw new IllegalArgumentException("Cannot add another row because the balance is zero.");
            principal = previous.balance();
            fromDate = previous.toDate();
            rate = request.rate() == null ? previous.rate() : request.rate();
        }

        LocalDate toDate = Objects.requireNonNull(request.toDate(), "To Date is mandatory.");
        BigDecimal payment = required(request.principalPayment(), "Principal Payment");
        Integer dayBasis = request.dayBasis() == null ? 365 : request.dayBasis();

        if (!toDate.isAfter(fromDate))
            throw new IllegalArgumentException("To Date must be later than From Date.");
        if (payment.compareTo(BigDecimal.ZERO) < 0)
            throw new IllegalArgumentException("Principal Payment must be 0 or more.");
        if (payment.compareTo(principal) > 0)
            throw new IllegalArgumentException("Principal Payment cannot exceed Principal Outstanding.");
        if (rate.compareTo(BigDecimal.ZERO) < 0 || rate.compareTo(new BigDecimal("100")) > 0)
            throw new IllegalArgumentException("Rate must be between 0 and 100.");
        if (dayBasis != 360 && dayBasis != 365)
            throw new IllegalArgumentException("Day Basis must be 360 or 365.");

        long days = ChronoUnit.DAYS.between(fromDate, toDate);
        BigDecimal profit = principal.multiply(rate)
            .multiply(BigDecimal.valueOf(days))
            .divide(BigDecimal.valueOf(dayBasis * 100L), 2, RoundingMode.HALF_UP);
        BigDecimal balance = principal.subtract(payment).setScale(2, RoundingMode.HALF_UP);
        BigDecimal totalDue = payment.add(profit).setScale(2, RoundingMode.HALF_UP);

        rows.add(new ScheduleRow(rows.size() + 1, money(principal), fromDate, toDate, days,
            money(payment), rate.setScale(2, RoundingMode.HALF_UP), money(profit), money(balance), money(totalDue)));
        entity.setRowsJson(writeRows(rows));
        repository.save(entity);
        return response(entity);
    }

    @Transactional
    public ScheduleResponse save(String id) {
        ScheduleEntity entity = getEntity(id);
        if (readRows(entity).isEmpty())
            throw new IllegalArgumentException("Generate at least one schedule row before saving.");
        if (entity.isSaved())
            throw new IllegalArgumentException("This schedule has already been saved.");
        entity.setSaved(true);
        repository.save(entity);
        return response(entity);
    }

    @Transactional(readOnly = true)
    public ScheduleResponse get(String id) { return response(getEntity(id)); }

    private ScheduleEntity getEntity(String id) {
        return repository.findById(id).orElseThrow(() -> new NoSuchElementException("Schedule not found."));
    }

    private BigDecimal required(BigDecimal value, String field) {
        if (value == null) throw new IllegalArgumentException(field + " is mandatory.");
        return value;
    }
    private BigDecimal money(BigDecimal value) { return value.setScale(2, RoundingMode.HALF_UP); }

    private List<ScheduleRow> readRows(ScheduleEntity entity) {
        try { return mapper.readValue(entity.getRowsJson(), new TypeReference<List<ScheduleRow>>() {}); }
        catch (Exception ex) { throw new IllegalStateException("Could not read schedule rows.", ex); }
    }
    private String writeRows(List<ScheduleRow> rows) {
        try { return mapper.writeValueAsString(rows); }
        catch (Exception ex) { throw new IllegalStateException("Could not store schedule rows.", ex); }
    }

    private ScheduleResponse response(ScheduleEntity entity) {
        List<ScheduleRow> rows = readRows(entity);
        BigDecimal totalPayment = rows.stream().map(ScheduleRow::principalPayment).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalProfit = rows.stream().map(ScheduleRow::profitAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalDue = rows.stream().map(ScheduleRow::totalDue).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal closingBalance = rows.isEmpty() ? BigDecimal.ZERO : rows.get(rows.size() - 1).balance();
        return new ScheduleResponse(entity.getId(), entity.isSaved(), rows, money(totalPayment),
            money(totalProfit), money(totalDue), money(closingBalance));
    }
}
