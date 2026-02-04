package com.outlay.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

import jakarta.annotation.PostConstruct;

@Configuration
@EnableScheduling
@Slf4j
public class SchedulingConfig {

    @PostConstruct
    public void init() {
        log.info("Scheduling configuration initialized");
    }
}
