package net.naour.myaiagentsapp;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import net.naour.myaiagentsapp.Services.VideoAnalysisService;
import net.naour.myaiagentsapp.agents.YoutubeAgent;
import net.naour.myaiagentsapp.agents.VideoConformitAgent;
import net.naour.myaiagentsapp.entity.Users;
import net.naour.myaiagentsapp.entity.VideoAnalysis;
import net.naour.myaiagentsapp.entity.Violations;
import net.naour.myaiagentsapp.entity.Severity;
import net.naour.myaiagentsapp.utils.FfmpegUtils;
import net.naour.myaiagentsapp.utils.OpenAiVision;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@RestController
@CrossOrigin(origins = "*")
public class YoutubeAgentController {

    private final YoutubeAgent youtubeAgent;
    private final VideoConformitAgent videoConformitAgent;
    private final VideoAnalysisService videoAnalysisService;

    public YoutubeAgentController(YoutubeAgent youtubeAgent,
                                  VideoConformitAgent videoConformitAgent,
                                  VideoAnalysisService videoAnalysisService) {
        this.youtubeAgent = youtubeAgent;
        this.videoConformitAgent = videoConformitAgent;
        this.videoAnalysisService = videoAnalysisService;
    }

    @GetMapping(value = "/insultanalyseyoutube", produces = MediaType.APPLICATION_JSON_VALUE)
    public String askAgent(@RequestParam String title, @RequestParam String textanalyse) {
        String fullText = title + "\n" + textanalyse;
        return youtubeAgent.DetectReport(fullText);
    }

    @PostMapping(value = "/api/analyse-videoyoutube", consumes = MediaType.MULTIPART_FORM_DATA_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public String analyseVideo(@RequestParam("video") MultipartFile videoFile) {
        File tempFile = null;
        List<File> frames = null;
        try {
            tempFile = File.createTempFile("video-", ".mp4");
            videoFile.transferTo(tempFile);

            frames = FfmpegUtils.extractFrames(tempFile);
            List<String> descriptions = OpenAiVision.describeImages(frames);

            return videoConformitAgent.detectFromFrames(descriptions);

        } catch (IOException e) {
            return "{\"error\": \"Erreur lors de l'analyse de la vidéo : " + e.getMessage() + "\"}";
        } finally {
            if (tempFile != null && tempFile.exists()) tempFile.delete();
            if (frames != null) frames.forEach(f -> { if (f.exists()) f.delete(); });
        }
    }

    @PostMapping(value = "/api/analyse-completeyoutube",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE,
            produces = MediaType.APPLICATION_JSON_VALUE)
    public String analyseComplete(
            @RequestParam(value = "video", required = false) MultipartFile videoFile,
            @RequestParam(value = "title", required = false) String title,
            @RequestParam(value = "description", required = false) String description,
            Authentication authentication  // Récupération de l'utilisateur connecté
    ) {
        String texteResultJson = "{\"violations\":[],\"summary\":\"Pas d'analyse texte effectuée.\"}";
        if (title != null || description != null) {
            String fullText = (title == null ? "" : title) + "\n" + (description == null ? "" : description);
            texteResultJson = youtubeAgent.DetectReport(fullText);
        }

        String videoResultJson = "{\"violations\":[],\"summary\":\"Pas d'analyse vidéo effectuée.\"}";
        if (videoFile != null && !videoFile.isEmpty()) {
            File tempFile = null;
            List<File> frames = null;
            try {
                tempFile = File.createTempFile("video-", ".mp4");
                videoFile.transferTo(tempFile);

                frames = FfmpegUtils.extractFrames(tempFile);
                List<String> descriptions = OpenAiVision.describeImages(frames);

                videoResultJson = videoConformitAgent.detectFromFrames(descriptions);

            } catch (IOException e) {
                return "{\"error\": \"Erreur lors de l'analyse de la vidéo : " + e.getMessage() + "\"}";
            } finally {
                if (tempFile != null && tempFile.exists()) tempFile.delete();
                if (frames != null) frames.forEach(f -> { if (f.exists()) f.delete(); });
            }
        }

        try {
            ObjectMapper mapper = new ObjectMapper();

            var texteJsonNode = mapper.readTree(texteResultJson);
            var videoJsonNode = mapper.readTree(videoResultJson);

            ArrayNode combinedViolations = mapper.createArrayNode();
            if (texteJsonNode.has("violations")) combinedViolations.addAll((ArrayNode) texteJsonNode.get("violations"));
            if (videoJsonNode.has("violations")) combinedViolations.addAll((ArrayNode) videoJsonNode.get("violations"));

            String combinedSummary = combinedViolations.size() == 0 ?
                    "Aucune violation détectée dans le texte et la vidéo." :
                    combinedViolations.size() + " violation(s) détectée(s) dans le texte et/ou la vidéo.";

            // Récupération de l'utilisateur connecté
            Users user = (Users) authentication.getPrincipal();

            // Création de l'analyse
            VideoAnalysis analysis = VideoAnalysis.builder()
                    .title(title)
                    .description(description)
                    .filePath(videoFile != null ? videoFile.getOriginalFilename() : null)
                    .summary(combinedSummary)
                    .status(combinedViolations.size() == 0 ? "approved" : "rejected")
                    .createdAt(LocalDateTime.now())
                    .violations(new ArrayList<>())
                    .user(user)  // <-- IMPORTANT
                    .build();

            // Ajouter les violations
            for (var violationNode : combinedViolations) {
                Violations violation = Violations.builder()
                        .type(violationNode.get("type").asText())
                        .severity(Severity.valueOf(
                                violationNode.get("severity").asText().substring(0,1).toUpperCase() +
                                        violationNode.get("severity").asText().substring(1).toLowerCase()
                        ))
                        .recommendation(violationNode.get("recommendation").asText())
                        .detectedAt(LocalDateTime.now())
                        .videoAnalysis(analysis)
                        .build();
                analysis.getViolations().add(violation);
            }

            // Sauvegarder dans la base
            videoAnalysisService.saveAnalysis(analysis, user.getId(), 1L);

            ObjectNode combinedResult = mapper.createObjectNode();
            combinedResult.set("violations", combinedViolations);
            combinedResult.put("summary", combinedSummary);

            return mapper.writeValueAsString(combinedResult);

        } catch (Exception e) {
            return "{\"error\": \"Erreur lors de la combinaison des résultats : " + e.getMessage() + "\"}";
        }
    }


    @PostMapping("/api/save-analysis")
    public VideoAnalysis saveAnalysis(
            @RequestParam(value = "video", required = false) MultipartFile videoFile,
            @RequestParam(value = "title", required = false) String title,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam("summary") String summary,
            @RequestParam("violations") String violationsJson,
            Authentication authentication
    ) throws IOException {
        Users user = (Users) authentication.getPrincipal();

        List<Violations> violations = new ObjectMapper()
                .readValue(violationsJson, new TypeReference<List<Violations>>() {});

        VideoAnalysis analysis = VideoAnalysis.builder()
                .title(title)
                .description(description)
                .filePath(videoFile != null ? videoFile.getOriginalFilename() : null)
                .summary(summary)
                .status(violations.isEmpty() ? "approved" : "rejected")
                .createdAt(LocalDateTime.now())
                .violations(violations)
                .user(user)
                .build();

        // ⚡ Passer l'ID utilisateur et ID plateforme au service
        return videoAnalysisService.saveAnalysis(analysis, user.getId(), 1L);
    }
}
