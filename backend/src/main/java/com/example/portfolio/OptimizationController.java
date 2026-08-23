package com.example.portfolio;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/optimize")
public class OptimizationController {

    @Autowired
    private PortfolioOptimizerService optimizerService;

    @PostMapping("/upload")
    public ResponseEntity<OptimizationResponse> handleFileUpload(
            @RequestParam("file") MultipartFile file,
            @RequestParam("budget") int budget) {
        
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }

        try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream()));
             CSVParser csvParser = new CSVParser(reader, CSVFormat.DEFAULT.withFirstRecordAsHeader().withIgnoreHeaderCase().withTrim())) {
            
            List<Asset> assets = new ArrayList<>();
            for (CSVRecord record : csvParser) {
                String name = record.get("Name");
                int price = (int) Double.parseDouble(record.get("Price"));
                int expectedReturn = (int) Double.parseDouble(record.get("ExpectedReturn"));
                int returnTime = (int) Double.parseDouble(record.get("ReturnTime"));
                int riskLevel = (int) Double.parseDouble(record.get("RiskLevel"));
                
                assets.add(new Asset(name, price, expectedReturn, returnTime, riskLevel));
            }

            OptimizationResponse response = optimizerService.optimize(assets, budget);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }
}
