package net.naour.myaiagentsapp;

import net.naour.myaiagentsapp.Repositories.VideoAnalysisRepository;
import net.naour.myaiagentsapp.entity.VideoAnalysisDTO;
import net.naour.myaiagentsapp.entity.VideoAnalysis;
import net.naour.myaiagentsapp.entity.ViolationDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "*")
public class AnalysisReportController {

    @Autowired
    private VideoAnalysisRepository reportRepository;

    @GetMapping
    public List<VideoAnalysisDTO> getAllReports() {
        return reportRepository.findAll().stream()
                .map(video -> VideoAnalysisDTO.builder()
                        .id(video.getId())
                        .title(video.getTitle())
                        .platformName(video.getPlatform() != null ? video.getPlatform().getName() : "Unknown")
                        .status(video.getStatus())
                        .createdAt(video.getCreatedAt())
                        .violations(video.getViolations() != null ?
                                video.getViolations().stream()
                                        .map(v -> ViolationDTO.builder()
                                                .type(v.getType())
                                                .severity(v.getSeverity())
                                                .recommendation(v.getRecommendation())
                                                .detectedAt(v.getDetectedAt())
                                                .build())
                                        .toList()
                                : List.of())
                        .build()
                )
                .collect(Collectors.toList());
    }
}