package net.naour.myaiagentsapp.Repositories;

import net.naour.myaiagentsapp.entity.Violations;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ViolationRepository extends JpaRepository<Violations, Long> {
    List<Violations> findByVideoAnalysis_Id(Long id);
}


