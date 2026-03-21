package com.oasis.gateway.controller;

import com.oasis.gateway.model.Location;
import com.oasis.gateway.repository.LocationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST Controller for managing monitored geographic locations in Morocco.
 * The frontend uses this to populate the location dropdown on the dashboard.
 */
@Slf4j
@RestController
@RequestMapping("/api/locations")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class LocationController {

    private final LocationRepository locationRepository;

    /**
     * Get all locations (active and inactive) — used to populate the UI dropdown
     */
    @GetMapping
    public ResponseEntity<List<Location>> getAllLocations() {
        log.info("Fetching all locations");
        return ResponseEntity.ok(locationRepository.findAll());
    }

    /**
     * Returns the single currently-active location (first active one).
     */
    @GetMapping("/active")
    public ResponseEntity<Location> getActiveLocation() {
        List<Location> active = locationRepository.findByActiveTrue();
        if (active.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(active.get(0));
    }

    /**
     * Switch the active monitoring location:
     * deactivates ALL, then activates the requested one.
     */
    @PutMapping("/{id}/activate")
    public ResponseEntity<Location> activateLocation(@PathVariable Long id) {
        log.info("Switching active location to id={}", id);
        //deactivate all
        locationRepository.findAll().forEach(loc -> {
            loc.setActive(false);
            locationRepository.save(loc);
        });
        //activate the chosen one
        return locationRepository.findById(id)
                .map(loc -> {
                    loc.setActive(true);
                    Location saved = locationRepository.save(loc);
                    log.info("Active location is now: {}", saved.getName());
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Register a new location for polling.
     */
    @PostMapping
    public ResponseEntity<Location> addLocation(@RequestBody Location location) {
        log.info("Adding new location: {}", location.getName());
        Location saved = locationRepository.save(location);
        return ResponseEntity.ok(saved);
    }

    /**
     * Deactivate a location — it will no longer be polled by the scheduler
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deactivateLocation(@PathVariable Long id) {
        log.info("Deactivating location id={}", id);
        locationRepository.findById(id).ifPresent(loc -> {
            loc.setActive(false);
            locationRepository.save(loc);
        });
        return ResponseEntity.noContent().build();
    }
}
