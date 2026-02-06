package com.oasis.gateway.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "predicted_energy_facts")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PredictedEnergyFact {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    //from the csv dt
    private LocalDateTime timestamp;

    //supply , demand energies
    private String energyType;

    private Double predictedValue;

    //kWh or kW
    private String unit;

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}