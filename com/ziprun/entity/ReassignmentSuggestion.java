package com.ziprun.entity;

import com.ziprun.enums.SuggestionStatus;
import com.ziprun.enums.TriggerReason;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "reassignment_suggestions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReassignmentSuggestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Order requiring reassignment
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    // Agent currently assigned
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "current_agent_id", nullable = false)
    private Agent currentAgent;

    // AI/Rule suggested agent
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "recommended_agent_id", nullable = false)
    private Agent recommendedAgent;

    @Column(name = "confidence_score")
    private Double confidenceScore;

    @Column(columnDefinition = "TEXT")
    private String reasoning;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SuggestionStatus status;

    @Enumerated(EnumType.STRING)
    @Column(name = "trigger_reason", nullable = false)
    private TriggerReason triggerReason;

	public void setStatus(SuggestionStatus status2) {
		// TODO Auto-generated method stub
		
	}
}