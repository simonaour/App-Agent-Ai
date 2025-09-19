package net.naour.myaiagentsapp;

import net.naour.myaiagentsapp.agents.TiktokAgent;

import net.naour.myaiagentsapp.agents.VideoConformitAgent;
import net.naour.myaiagentsapp.utils.FfmpegUtils;
import net.naour.myaiagentsapp.utils.OpenAiVision;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.List;

@RestController
@CrossOrigin(origins = "*")
public class TiktokController {

    private final TiktokAgent TiktokAgent;
    private final VideoConformitAgent videoConformitAgent;

    public TiktokController(TiktokAgent TiktokAgent, VideoConformitAgent videoConformitAgent) {
        this.TiktokAgent = TiktokAgent;
        this.videoConformitAgent = videoConformitAgent;
    }

    @GetMapping(value = "/insultanalysetiktok", produces = MediaType.APPLICATION_JSON_VALUE)
    public String askAgent(@RequestParam String caption, @RequestParam String hashtags, @RequestParam String location) {
        String fullText = caption + "\n" + hashtags + "\n" + location;
        return TiktokAgent.DetectReport(fullText);
    }

    @PostMapping(value = "/api/analyse-videotiktok", consumes = MediaType.MULTIPART_FORM_DATA_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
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
            if (frames != null) {
                for (File frame : frames) {
                    if (frame.exists()) frame.delete();
                }
            }
        }
    }

    @PostMapping(value = "/api/analyse-completetiktok", consumes = MediaType.MULTIPART_FORM_DATA_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public String analyseComplete(
            @RequestParam(value = "video", required = false) MultipartFile videoFile,
            @RequestParam(value = "caption", required = false) String caption,
            @RequestParam(value = "location", required = false) String location,
            @RequestParam(value = "hashtags", required = false) String hashtags
    ) {
        String texteResultJson = "{\"violations\":[],\"summary\":\"Pas d'analyse texte effectuée.\"}";
        if (caption != null || location != null || hashtags != null) {
            String fullText = (caption == null ? "" : caption) + "\n"
                    + (location == null ? "" : location) + "\n"
                    + (hashtags == null ? "" : hashtags);
            texteResultJson = TiktokAgent.DetectReport(fullText);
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
                if (frames != null) {
                    for (File frame : frames) if (frame.exists()) frame.delete();
                }
            }
        }

        try {
            var mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            var texteJsonNode = mapper.readTree(texteResultJson);
            var videoJsonNode = mapper.readTree(videoResultJson);

            var combinedViolations = mapper.createArrayNode();
            if (texteJsonNode.has("violations")) {
                combinedViolations.addAll((com.fasterxml.jackson.databind.node.ArrayNode) texteJsonNode.get("violations"));
            }
            if (videoJsonNode.has("violations")) {
                combinedViolations.addAll((com.fasterxml.jackson.databind.node.ArrayNode) videoJsonNode.get("violations"));
            }

            String combinedSummary;
            int count = combinedViolations.size();
            if (count == 0) {
                combinedSummary = "Aucune violation détectée dans le texte et la vidéo.";
            } else {
                combinedSummary = count + " violation(s) détectée(s) dans le texte et/ou la vidéo.";
            }

            var combinedResult = mapper.createObjectNode();
            combinedResult.set("violations", combinedViolations);
            combinedResult.put("summary", combinedSummary);

            return mapper.writeValueAsString(combinedResult);

        } catch (Exception e) {
            return "{\"error\": \"Erreur lors de la combinaison des résultats : " + e.getMessage() + "\"}";
        }
    }
}
