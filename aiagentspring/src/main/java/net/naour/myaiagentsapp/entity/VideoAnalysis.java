package net.naour.myaiagentsapp.entity;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Entity
@Table(name = "videoanalysis")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VideoAnalysis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id") // correspond à ta vraie colonne
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = true)
    private Users user;

    @ManyToOne
    @JoinColumn(name = "platform_id", nullable = false)
    private Platforms platform;
    @Column(nullable = true)
    private String title;

    @Column(nullable = true)
    @Lob
    private String description;

    private String filePath;

    @Lob
    private String summary;

    private String status; // "approved" ou "rejected"

    private LocalDateTime createdAt;

    // Relation avec Violations
    @OneToMany(mappedBy = "videoAnalysis", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference
    private List<Violations> violations;

    @Column(nullable = true)
    private String caption;      // nouvelle colonne
    @Column(nullable = true)
    private String location;     // nouvelle colonne
    @Column(nullable = true)
    private String hashtags;     // nouvelle colonne
}
