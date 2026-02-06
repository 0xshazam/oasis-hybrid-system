package com.oasis.gateway.model;

import com.opencsv.bean.CsvBindByName;
import lombok.Data;

@Data
public class ProductionCsvBean {
    @CsvBindByName(column = "dt")
    private String dt;

    //this will act as Ground of truth
    @CsvBindByName(column = "target_solar_kwh")
    private float actualSolar;
}