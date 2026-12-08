package com.repayment.controller;

import com.repayment.dto.*;
import com.repayment.service.ScheduleService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/schedules")
@CrossOrigin(originPatterns = {"http://localhost:*", "http://127.0.0.1:*"})
public class ScheduleController {
    private final ScheduleService service;
    public ScheduleController(ScheduleService service) { this.service = service; }

    @PostMapping
    public ScheduleResponse create() { return service.createSchedule(); }

    @PostMapping("/{id}/rows")
    public ScheduleResponse addRow(@PathVariable String id, @RequestBody RowRequest request) {
        return service.addRow(id, request);
    }

    @PostMapping("/{id}/save")
    public ScheduleResponse save(@PathVariable String id) { return service.save(id); }

    @GetMapping("/{id}")
    public ScheduleResponse get(@PathVariable String id) { return service.get(id); }
}
