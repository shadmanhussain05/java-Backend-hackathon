package com.fusioninnovation.web;

import com.fusioninnovation.service.*;
import com.fusioninnovation.web.Dto.*;
import com.fasterxml.jackson.databind.JsonNode;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class EnquiryController {
    private final EnquiryWorkflowService workflow;
    private final EnquiryNotifier notifier;
    public EnquiryController(EnquiryWorkflowService workflow, EnquiryNotifier notifier) {
        this.workflow = workflow; this.notifier = notifier;
    }
    @PostMapping("/enquiries")
    public ResponseEntity<Map<String, String>> create(@Valid @RequestBody EnquiryRequest r) {
        var enquiry = workflow.create(r); // Transaction commits before any SMTP calls.
        var outcome = notifier.notify(enquiry);
        try { workflow.notification(enquiry.getId(), outcome); }
        catch (Exception ignored) { /* The enquiry is already committed; never expose database details. */ }
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("status", "received"));
    }
    @GetMapping("/admin/enquiries")
    public List<EnquiryView> list() { return workflow.list(); }
    @PatchMapping("/admin/enquiries/{id}")
    public EnquiryView patch(@PathVariable Long id, @RequestBody JsonNode body) { return workflow.patch(id, body); }
    @DeleteMapping("/admin/enquiries/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        workflow.delete(id);
        return ResponseEntity.noContent().build();
    }
}
