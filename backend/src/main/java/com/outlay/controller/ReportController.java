package com.outlay.controller;

import com.outlay.dto.response.DashboardResponse;
import com.outlay.dto.response.ReportResponse;
import com.outlay.model.User;
import com.outlay.service.PdfExportService;
import com.outlay.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;
    private final PdfExportService pdfExportService;

    @GetMapping("/summary")
    public ResponseEntity<ReportResponse> getSummaryReport(
            @AuthenticationPrincipal User user,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end
    ) {
        return ResponseEntity.ok(reportService.getSummaryReport(user.getId(), start, end));
    }

    @GetMapping("/by-category")
    public ResponseEntity<List<DashboardResponse.CategoryBreakdown>> getCategoryBreakdown(
            @AuthenticationPrincipal User user,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end
    ) {
        return ResponseEntity.ok(reportService.getCategoryBreakdown(user.getId(), start, end));
    }

    @GetMapping("/monthly-trend")
    public ResponseEntity<ReportResponse> getMonthlyTrendReport(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) Integer year
    ) {
        int targetYear = year != null ? year : LocalDate.now().getYear();
        return ResponseEntity.ok(reportService.getMonthlyTrendReport(user.getId(), targetYear));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboardReport(
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.ok(reportService.getDashboardReport(user.getId()));
    }

    @GetMapping("/money-flow")
    public ResponseEntity<List<Map<String, Object>>> getMoneyFlow(
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.ok(reportService.getMoneyFlow(user.getId()));
    }

    @GetMapping("/fiscal-health")
    public ResponseEntity<Map<String, Object>> getFiscalHealth(
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.ok(reportService.getFiscalHealth(user.getId()));
    }

    @GetMapping("/strategic-outlook")
    public ResponseEntity<Map<String, Object>> getStrategicOutlook(
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.ok(reportService.getStrategicOutlook(user.getId()));
    }

    @GetMapping("/trends")
    public ResponseEntity<ReportResponse> getTrends(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) Integer year
    ) {
        int targetYear = year != null ? year : LocalDate.now().getYear();
        return ResponseEntity.ok(reportService.getMonthlyTrendReport(user.getId(), targetYear));
    }

    @GetMapping("/export-pdf")
    public ResponseEntity<byte[]> exportPdf(
            @AuthenticationPrincipal User user,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end
    ) {
        byte[] pdfContent = pdfExportService.generateReport(user.getId(), start, end);

        String filename = String.format("northstar-report-%s-to-%s.pdf",
                start.format(DateTimeFormatter.ISO_DATE),
                end.format(DateTimeFormatter.ISO_DATE)
        );

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .body(pdfContent);
    }

    @PostMapping("/generate-pdf")
    public ResponseEntity<byte[]> generatePdf(
            @AuthenticationPrincipal User user,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end
    ) {
        return exportPdf(user, start, end);
    }
}
