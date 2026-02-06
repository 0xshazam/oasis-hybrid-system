package com.oasis.gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class OasisHybridOrchestratorApplication {

	public static void main(String[] args) {
		SpringApplication.run(OasisHybridOrchestratorApplication.class, args);
	}

}
