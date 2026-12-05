package com.fusioninnovation.web;

import com.fusioninnovation.model.Enquiry;
import com.fusioninnovation.repo.EnquiryRepository;
import com.fusioninnovation.web.Dto.*;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class EnquiryController {
    private final EnquiryRepository repo;
    public EnquiryController(EnquiryRepository repo) { this.repo = repo; }

    /** Public: website contact form. JPA uses parameterized SQL, so SQL injection is not possible here. */
    @PostMapping("/enquiries")
    public ResponseEntity<Map<String, String>> create(@Valid @RequestBody EnquiryRequest r) {
        repo.save(new Enquiry(r.name().strip(), r.email().strip().toLowerCase(), r.service().strip(), r.message().strip()));
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("status", "received"));
    }

    /** Admin only (see SecurityConfig). */
    @GetMapping("/admin/enquiries")
    public List<EnquiryView> list() {
        return repo.findTop500ByOrderByIdDesc().stream()
            .map(e -> new EnquiryView(e.getId(), e.getName(), e.getEmail(), e.getService(), e.getMessage(), e.getCreatedAt()))
            .toList();
    }

    @DeleteMapping("/admin/enquiries/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (repo.existsById(id)) repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
