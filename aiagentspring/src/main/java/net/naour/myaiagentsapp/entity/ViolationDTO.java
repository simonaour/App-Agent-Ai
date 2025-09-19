package net.naour.myaiagentsapp.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ViolationDTO {
    private String type;
    private Severity severity;
    private String recommendation;
    private LocalDateTime detectedAt;
}
