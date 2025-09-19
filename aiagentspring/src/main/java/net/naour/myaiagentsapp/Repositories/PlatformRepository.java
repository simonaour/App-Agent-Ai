package net.naour.myaiagentsapp.Repositories;


import net.naour.myaiagentsapp.entity.Platforms;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PlatformRepository extends JpaRepository<Platforms, Long> {
    Optional<Platforms> findByName(String name);
}