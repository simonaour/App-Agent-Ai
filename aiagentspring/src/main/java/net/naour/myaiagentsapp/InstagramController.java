package net.naour.myaiagentsapp;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import net.naour.myaiagentsapp.Services.VideoAnalysisService;
import net.naour.myaiagentsapp.agents.InstagramAgent;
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
public class InstagramController {

    private final InstagramAgent instagramAgent;
    private final VideoConformitAgent videoConformitAgent;
    private final VideoAnalysisService videoAnalysisService;

    public InstagramController(InstagramAgent instagramAgent,
                               VideoConformitAgent videoConformitAgent,
                               VideoAnalysisService videoAnalysisService) {
        this.instagramAgent = instagramAgent;
        this.videoConformitAgent = videoConformitAgent;
        this.videoAnalysisService = videoAnalysisService;
    }

    @GetMapping(value = "/insultanalyseinstagram", produces = MediaType.APPLICATION_JSON_VALUE)
    public String askAgent(@RequestParam String caption,
                           @RequestParam String hashtags,
                           @RequestParam String location) {
        String fullText = caption + "\n" + hashtags + "\n" + location;
        return instagramAgent.DetectReport(fullText);
    }

    @PostMapping(value = "/api/analyse-videoinstagram",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE,
            produces = MediaType.APPLICATION_JSON_VALUE)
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

    @PostMapping(value = "/api/analyse-completeinstagram",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE,
            produces = MediaType.APPLICATION_JSON_VALUE)
    public String analyseComplete(
            @RequestParam(value = "video", required = false) MultipartFile videoFile,
            @RequestParam(value = "caption", required = false) String caption,
            @RequestParam(value = "location", required = false) String location,
            @RequestParam(value = "hashtags", required = false) String hashtags,
            Authentication authentication
    ) {
        String texteResultJson = "{\"violations\":[],\"summary\":\"Pas d'analyse texte effectuée.\"}";
        if (caption != null || location != null || hashtags != null) {
            String fullText = (caption == null ? "" : caption) + "\n"
                    + (location == null ? "" : location) + "\n"
                    + (hashtags == null ? "" : hashtags);
            texteResultJson = instagramAgent.DetectReport(fullText);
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

            // 🔑 Récupération utilisateur connecté
            Users user = (Users) authentication.getPrincipal();

            // Création de l'analyse
            VideoAnalysis analysis = VideoAnalysis.builder()
                    .title(caption)
                    .description(location + " " + hashtags)
                    .filePath(videoFile != null ? videoFile.getOriginalFilename() : null)
                    .summary(combinedSummary)
                    .status(combinedViolations.size() == 0 ? "approved" : "rejected")
                    .createdAt(LocalDateTime.now())
                    .violations(new ArrayList<>())
                    .user(user)
                    .build();

            // Ajout des violations
            for (var violationNode : combinedViolations) {
                Violations violation = Violations.builder()
                        .type(violationNode.get("type").asText())
                        .severity(Severity.valueOf(
                                violationNode.get("severity").asText().substring(0, 1).toUpperCase() +
                                        violationNode.get("severity").asText().substring(1).toLowerCase()
                        ))
                        .recommendation(violationNode.get("recommendation").asText())
                        .detectedAt(LocalDateTime.now())
                        .videoAnalysis(analysis)
                        .build();
                analysis.getViolations().add(violation);
            }

            // Sauvegarder en base
            videoAnalysisService.saveAnalysis(analysis, user.getId(), 2L); // ⚠️ ici j’ai mis 2L pour Instagram

            ObjectNode combinedResult = mapper.createObjectNode();
            combinedResult.set("violations", combinedViolations);
            combinedResult.put("summary", combinedSummary);

            return mapper.writeValueAsString(combinedResult);

        } catch (Exception e) {
            return "{\"error\": \"Erreur lors de la combinaison des résultats : " + e.getMessage() + "\"}";
        }
    }


    @CrossOrigin(origins = "*")
    @PostMapping("/api/save-analysis-instagram")
    public VideoAnalysis saveAnalysis(
            @RequestParam(value = "video", required = false) MultipartFile videoFile,
            @RequestParam(value = "caption", required = false) String caption,
            @RequestParam(value = "location", required = false) String location,
            @RequestParam(value = "hashtags", required = false) String hashtags,
            @RequestParam("summary") String summary,
            @RequestParam("violations") String violationsJson,
            Authentication authentication
    ) throws IOException {
        Users user = (Users) authentication.getPrincipal();

        List<Violations> violations = new ObjectMapper()
                .readValue(violationsJson, new TypeReference<List<Violations>>() {});

        VideoAnalysis analysis = VideoAnalysis.builder()
                .caption(caption)
                .hashtags(hashtags)
                .location(location)
                .filePath(videoFile != null ? videoFile.getOriginalFilename() : null)
                .summary(summary)
                .status(violations.isEmpty() ? "approved" : "rejected")
                .createdAt(LocalDateTime.now())
                .violations(violations)
                .user(user)
                .build();

        // Sauvegarder avec l’ID plateforme (2L pour Instagram)
        return videoAnalysisService.saveAnalysis(analysis, user.getId(), 2L);
    }
}
