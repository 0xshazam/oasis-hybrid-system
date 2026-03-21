package com.oasis.gateway.repository;

import com.oasis.gateway.model.Location;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository for monitored locations
 */
@Repository
public interface LocationRepository extends JpaRepository<Location, Long> {

    /**
     * Fetch only the locations that are currently active (polled by the scheduler)
     */
    List<Location> findByActiveTrue();
}
