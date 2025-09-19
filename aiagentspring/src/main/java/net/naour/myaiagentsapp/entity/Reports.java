package net.naour.myaiagentsapp.entity;



import jakarta.persistence.*;
import lombok.*;

import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data


@Entity
@Table(name = "reports")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
public class Reports {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long reportId;

    @ManyToOne
    @JoinColumn(name = "analysis_id", nullable = false)
    private VideoAnalysis videoAnalysis;

    private java.time.LocalDateTime generatedAt;
    private String reportFile;
    @Lob
    private String summary;
}