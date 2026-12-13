package com.fusioninnovation.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "enquiry_workflow")
public class EnquiryWorkflow {
    public enum Kind { SALES, CAREERS, SUPPORT }
    public enum Status { NEW, CONTACTED, PROPOSAL, WON, LOST }
    public enum NotificationStatus { DISABLED, SENT, FAILED }
    @Id @Column(name = "enquiry_id") private Long enquiryId;
    @Enumerated(EnumType.STRING) private Kind kind;
    @Enumerated(EnumType.STRING) private Status status = Status.NEW;
    private Instant followUpAt;
    @Column(length = 5000) private String notes = "";
    @Enumerated(EnumType.STRING) private NotificationStatus notificationStatus = NotificationStatus.DISABLED;
    protected EnquiryWorkflow() {}
    public EnquiryWorkflow(Long id, Kind kind) { this.enquiryId = id; this.kind = kind; }
    public Long getEnquiryId() { return enquiryId; }
    public Kind getKind() { return kind; }
    public Status getStatus() { return status; }
    public Instant getFollowUpAt() { return followUpAt; }
    public String getNotes() { return notes; }
    public NotificationStatus getNotificationStatus() { return notificationStatus; }
    public void setStatus(Status value) { status = value; }
    public void setFollowUpAt(Instant value) { followUpAt = value; }
    public void setNotes(String value) { notes = value; }
    public void setNotificationStatus(NotificationStatus value) { notificationStatus = value; }
}
