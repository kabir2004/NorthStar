package com.outlay.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CsvImportResponse {

    private int totalRows;
    private int importedCount;
    private int skippedCount;
    private int autoCategorizedCount;
    private List<String> errors;
}
