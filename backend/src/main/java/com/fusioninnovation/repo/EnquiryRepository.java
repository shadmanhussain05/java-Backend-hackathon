package com.fusioninnovation.repo;

import com.fusioninnovation.model.Enquiry;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EnquiryRepository extends JpaRepository<Enquiry, Long> {
    List<Enquiry> findTop500ByOrderByIdDesc();
}
