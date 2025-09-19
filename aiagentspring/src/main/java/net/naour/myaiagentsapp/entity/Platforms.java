package net.naour.myaiagentsapp.entity;


import jakarta.persistence.*;
import lombok.*;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;

@Data


@Entity
@Table(name = "platforms")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
public class Platforms {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long Id;

    @Column(nullable = false, unique = true)
    private String name; // YouTube, TikTok, Instagram

    private String description;

    private LocalDateTime createdAt;
}
