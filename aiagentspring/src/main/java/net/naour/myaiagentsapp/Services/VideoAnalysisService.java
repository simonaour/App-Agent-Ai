package net.naour.myaiagentsapp.Services;

import jakarta.transaction.Transactional;
import net.naour.myaiagentsapp.Repositories.PlatformRepository;
import net.naour.myaiagentsapp.Repositories.UserRepository;
import net.naour.myaiagentsapp.Repositories.VideoAnalysisRepository;
import net.naour.myaiagentsapp.entity.Platforms;
import net.naour.myaiagentsapp.entity.Users;
import net.naour.myaiagentsapp.entity.VideoAnalysis;
import net.naour.myaiagentsapp.entity.Violations;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
@Service
public class VideoAnalysisService {

    private final VideoAnalysisRepository videoAnalysisRepository;
    private final UserRepository userRepository;
    private final PlatformRepository platformRepository;

    public VideoAnalysisService(VideoAnalysisRepository videoAnalysisRepository,
                                UserRepository userRepository,
                                PlatformRepository platformRepository) {
        this.videoAnalysisRepository = videoAnalysisRepository;
        this.userRepository = userRepository;
        this.platformRepository = platformRepository;
    }

    @Transactional
    public VideoAnalysis saveAnalysis(VideoAnalysis analysis, Long userId, Long platformId) {

        // ⚡ Lier l'utilisateur
        if (userId != null) {
            var user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));
            analysis.setUser(user);
        }

        // ⚡ Lier la plateforme
        var platform = platformRepository.findById(platformId)
                .orElseThrow(() -> new RuntimeException("Plateforme introuvable"));
        analysis.setPlatform(platform);

        analysis.setCreatedAt(LocalDateTime.now());

        // ⚡ Gestion sécurisée des violations pour éviter DetachedEntity
        if (analysis.getViolations() != null) {
            List<Violations> attachedViolations = new ArrayList<>();
            for (Violations v : analysis.getViolations()) {
                v.setVideoAnalysis(analysis); // lien vers l'analyse
                attachedViolations.add(v);     // Hibernate va persister ces nouvelles violations
            }
            analysis.setViolations(attachedViolations);
        }

        // ⚡ Sauvegarde l'analyse ET les violations imbriquées
        return videoAnalysisRepository.save(analysis);
    }
}