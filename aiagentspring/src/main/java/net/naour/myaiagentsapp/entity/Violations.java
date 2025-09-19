package net.naour.myaiagentsapp.entity;
import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data


@Entity
@Table(name = "violations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class Violations {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "analysis_id")
    @JsonBackReference
    private VideoAnalysis videoAnalysis;


    private String type;

    @Enumerated(EnumType.STRING)
    private Severity severity;

    private String recommendation;

    private LocalDateTime detectedAt;

    // getters & setters
}
