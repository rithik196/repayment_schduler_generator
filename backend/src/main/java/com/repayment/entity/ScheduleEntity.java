package com.repayment.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "repayment_schedule")
public class ScheduleEntity {
    @Id
    private String id;
    private boolean saved;
    private LocalDateTime createdAt;
    @Lob
    @Column(columnDefinition = "CLOB")
    private String rowsJson;

    public ScheduleEntity() {}
    public ScheduleEntity(String id, boolean saved, LocalDateTime createdAt, String rowsJson) {
        this.id = id; this.saved = saved; this.createdAt = createdAt; this.rowsJson = rowsJson;
    }
    public String getId() { return id; }
    public boolean isSaved() { return saved; }
    public void setSaved(boolean saved) { this.saved = saved; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public String getRowsJson() { return rowsJson; }
    public void setRowsJson(String rowsJson) { this.rowsJson = rowsJson; }
}
