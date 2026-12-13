package com.fusioninnovation.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fusioninnovation.model.Enquiry;
import com.fusioninnovation.model.EnquiryWorkflow;
import com.fusioninnovation.model.EnquiryWorkflow.*;
import com.fusioninnovation.repo.*;
import com.fusioninnovation.web.Dto.*;
import java.time.Instant;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@Service
public class EnquiryWorkflowService {
    @org.springframework.beans.factory.annotation.Value("${app.enquiry-mail.enabled:false}")
    private boolean mailEnabled;
    private final EnquiryRepository enquiries;
    private final EnquiryWorkflowRepository workflows;
    public EnquiryWorkflowService(EnquiryRepository enquiries, EnquiryWorkflowRepository workflows) {
        this.enquiries = enquiries; this.workflows = workflows;
    }
    @Transactional
    public Enquiry create(EnquiryRequest r) {
        Enquiry e = enquiries.save(new Enquiry(r.name().strip(), r.email().strip().toLowerCase(Locale.ROOT),
            r.service().strip(), r.message().strip()));
        var workflow = new EnquiryWorkflow(e.getId(), r.kind() == null ? Kind.SALES : r.kind());
        workflow.setNotificationStatus(mailEnabled ? NotificationStatus.FAILED : NotificationStatus.DISABLED);
        workflows.save(workflow);
        return e;
    }
    private EnquiryWorkflow fallback(Enquiry e) {
        return new EnquiryWorkflow(e.getId(), "Careers".equalsIgnoreCase(e.getService().strip()) ? Kind.CAREERS : Kind.SALES);
    }
    private EnquiryView view(Enquiry e, EnquiryWorkflow w) {
        return new EnquiryView(e.getId(), e.getName(), e.getEmail(), e.getService(), e.getMessage(), e.getCreatedAt(),
            w.getKind(), w.getStatus(), w.getFollowUpAt(), w.getNotes(), w.getNotificationStatus());
    }
    @Transactional(readOnly = true)
    public List<EnquiryView> list() {
        var rows = enquiries.findTop500ByOrderByIdDesc();
        Map<Long, EnquiryWorkflow> byId = new HashMap<>();
        workflows.findAllById(rows.stream().map(Enquiry::getId).toList()).forEach(w -> byId.put(w.getEnquiryId(), w));
        return rows.stream().map(e -> view(e, byId.getOrDefault(e.getId(), fallback(e)))).toList();
    }
    @Transactional
    public EnquiryView patch(Long id, JsonNode body) {
        if (!body.isObject()) throw badInput();
        body.fieldNames().forEachRemaining(k -> { if (!Set.of("status", "followUpAt", "notes").contains(k)) throw badInput(); });
        Status status = null;
        Instant followUp = null;
        try {
            if (body.has("status")) {
                if (!body.get("status").isTextual()) throw badInput();
                status = Status.valueOf(body.get("status").textValue());
            }
            if (body.hasNonNull("followUpAt")) {
                if (!body.get("followUpAt").isTextual()) throw badInput();
                followUp = Instant.parse(body.get("followUpAt").textValue());
            }
        } catch (IllegalArgumentException | java.time.format.DateTimeParseException ex) { throw badInput(); }
        if (body.has("notes") && (!body.get("notes").isTextual() || body.get("notes").textValue().length() > 5000)) throw badInput();
        Enquiry e = enquiries.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        EnquiryWorkflow w = workflows.findById(id).orElseGet(() -> fallback(e));
        if (body.has("status")) w.setStatus(status);
        if (body.has("followUpAt")) w.setFollowUpAt(followUp);
        if (body.has("notes")) w.setNotes(body.get("notes").textValue());
        workflows.save(w);
        return view(e, w);
    }
    private ResponseStatusException badInput() { return new ResponseStatusException(HttpStatus.BAD_REQUEST); }
    @Transactional
    public void notification(Long id, NotificationStatus status) {
        workflows.findById(id).ifPresent(w -> { w.setNotificationStatus(status); workflows.save(w); });
    }
    @Transactional
    public void delete(Long id) {
        if (enquiries.existsById(id)) {
            workflows.findById(id).ifPresent(workflows::delete);
            workflows.flush();
            enquiries.deleteById(id);
        }
    }
}
