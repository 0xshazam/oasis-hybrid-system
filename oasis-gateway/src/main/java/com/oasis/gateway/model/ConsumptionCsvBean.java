package com.oasis.gateway.model;

import com.opencsv.bean.CsvBindByName;
import lombok.Data;

@Data
public class ConsumptionCsvBean {
    @CsvBindByName(column = "dt")
    private String dt;

    @CsvBindByName(column = "T2M")
    private float temperature;

    @CsvBindByName(column = "ALLSKY_SFC_SW_DWN")
    private float irradiance;

    @CsvBindByName(column = "RH2M")
    private float humidity;

    @CsvBindByName(column = "WS10M")
    private float windSpeed;

    @CsvBindByName(column = "HR")
    private int hour;

    @CsvBindByName(column = "MO")
    private int month;

    @CsvBindByName(column = "dow")
    private int dayOfWeek;

    @CsvBindByName(column = "is_weekend")
    private int isWeekend; // CSV has 0 or 1

    @CsvBindByName(column = "season")
    private String season;

    //those will act Ground truth
    @CsvBindByName(column = "elec_kw_dyn")
    private float actualElec;
    @CsvBindByName(column = "therm_kwth_dyn")
    private float actualTherm;
}