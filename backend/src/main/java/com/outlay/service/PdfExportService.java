package com.outlay.service;

import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.outlay.dto.response.DashboardResponse;
import com.outlay.dto.response.ReportResponse;
import com.outlay.dto.response.TransactionResponse;
import com.outlay.model.Transaction;
import com.outlay.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PdfExportService {

    private final TransactionRepository transactionRepository;
    private final ReportService reportService;

    private static final Font TITLE_FONT = new Font(Font.HELVETICA, 18, Font.BOLD, new Color(31, 41, 55));
    private static final Font HEADER_FONT = new Font(Font.HELVETICA, 12, Font.BOLD, new Color(55, 65, 81));
    private static final Font BODY_FONT = new Font(Font.HELVETICA, 10, Font.NORMAL, new Color(75, 85, 99));
    private static final Font MONEY_FONT = new Font(Font.HELVETICA, 10, Font.BOLD, new Color(16, 185, 129));
    private static final Font EXPENSE_FONT = new Font(Font.HELVETICA, 10, Font.BOLD, new Color(239, 68, 68));

    public byte[] generateReport(Long userId, LocalDate startDate, LocalDate endDate) {
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4, 50, 50, 50, 50);
            PdfWriter.getInstance(document, baos);
            document.open();

            // Title
            addTitle(document, startDate, endDate);

            // Summary section
            ReportResponse report = reportService.getSummaryReport(userId, startDate, endDate);
            addSummarySection(document, report);

            // Category breakdown
            if (report.getCategoryBreakdown() != null && !report.getCategoryBreakdown().isEmpty()) {
                addCategoryBreakdown(document, report.getCategoryBreakdown());
            }

            // Transactions table
            List<Transaction> transactions = transactionRepository.findByUserIdAndDateRange(userId, startDate, endDate);
            if (!transactions.isEmpty()) {
                addTransactionsTable(document, transactions);
            }

            document.close();
            return baos.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate PDF report", e);
        }
    }

    private void addTitle(Document document, LocalDate startDate, LocalDate endDate) throws DocumentException {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM d, yyyy");

        Paragraph title = new Paragraph("Expense Report", TITLE_FONT);
        title.setAlignment(Element.ALIGN_CENTER);
        title.setSpacingAfter(5);
        document.add(title);

        Paragraph dateRange = new Paragraph(
                startDate.format(formatter) + " - " + endDate.format(formatter),
                BODY_FONT
        );
        dateRange.setAlignment(Element.ALIGN_CENTER);
        dateRange.setSpacingAfter(20);
        document.add(dateRange);
    }

    private void addSummarySection(Document document, ReportResponse report) throws DocumentException {
        Paragraph sectionTitle = new Paragraph("Summary", HEADER_FONT);
        sectionTitle.setSpacingAfter(10);
        document.add(sectionTitle);

        PdfPTable table = new PdfPTable(2);
        table.setWidthPercentage(60);
        table.setHorizontalAlignment(Element.ALIGN_LEFT);
        table.setSpacingAfter(20);

        addSummaryRow(table, "Total Income", formatCurrency(report.getTotalIncome()), true);
        addSummaryRow(table, "Total Expenses", formatCurrency(report.getTotalExpense()), false);
        addSummaryRow(table, "Net Savings", formatCurrency(report.getNetSavings()),
                report.getNetSavings().compareTo(BigDecimal.ZERO) >= 0);
        addSummaryRow(table, "Savings Rate", String.format("%.1f%%", report.getSavingsRate()),
                report.getSavingsRate() >= 0);

        document.add(table);
    }

    private void addSummaryRow(PdfPTable table, String label, String value, boolean isPositive) {
        PdfPCell labelCell = new PdfPCell(new Phrase(label, BODY_FONT));
        labelCell.setBorder(Rectangle.NO_BORDER);
        labelCell.setPadding(5);
        table.addCell(labelCell);

        Font valueFont = isPositive ? MONEY_FONT : EXPENSE_FONT;
        PdfPCell valueCell = new PdfPCell(new Phrase(value, valueFont));
        valueCell.setBorder(Rectangle.NO_BORDER);
        valueCell.setPadding(5);
        valueCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
        table.addCell(valueCell);
    }

    private void addCategoryBreakdown(Document document, List<DashboardResponse.CategoryBreakdown> breakdown)
            throws DocumentException {
        Paragraph sectionTitle = new Paragraph("Spending by Category", HEADER_FONT);
        sectionTitle.setSpacingAfter(10);
        document.add(sectionTitle);

        PdfPTable table = new PdfPTable(3);
        table.setWidthPercentage(80);
        table.setWidths(new float[]{3, 2, 1});
        table.setSpacingAfter(20);

        // Header
        addTableHeader(table, new String[]{"Category", "Amount", "%"});

        // Data rows
        for (DashboardResponse.CategoryBreakdown category : breakdown) {
            addCell(table, category.getEmoji() + " " + category.getCategoryName(), BODY_FONT, Element.ALIGN_LEFT);
            addCell(table, formatCurrency(category.getAmount()), EXPENSE_FONT, Element.ALIGN_RIGHT);
            addCell(table, String.format("%.1f%%", category.getPercentage()), BODY_FONT, Element.ALIGN_RIGHT);
        }

        document.add(table);
    }

    private void addTransactionsTable(Document document, List<Transaction> transactions) throws DocumentException {
        document.newPage();

        Paragraph sectionTitle = new Paragraph("Transaction Details", HEADER_FONT);
        sectionTitle.setSpacingAfter(10);
        document.add(sectionTitle);

        PdfPTable table = new PdfPTable(4);
        table.setWidthPercentage(100);
        table.setWidths(new float[]{2, 3, 2, 2});

        // Header
        addTableHeader(table, new String[]{"Date", "Description", "Category", "Amount"});

        // Data rows
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM d");
        for (Transaction transaction : transactions) {
            addCell(table, transaction.getTransactionDate().format(formatter), BODY_FONT, Element.ALIGN_LEFT);
            addCell(table, transaction.getDescription() != null ? transaction.getDescription() : "-",
                    BODY_FONT, Element.ALIGN_LEFT);
            addCell(table, transaction.getCategory() != null ? transaction.getCategory().getName() : "-",
                    BODY_FONT, Element.ALIGN_LEFT);

            Font amountFont = transaction.getType().name().equals("INCOME") ? MONEY_FONT : EXPENSE_FONT;
            String prefix = transaction.getType().name().equals("INCOME") ? "+" : "-";
            addCell(table, prefix + formatCurrency(transaction.getAmount()), amountFont, Element.ALIGN_RIGHT);
        }

        document.add(table);
    }

    private void addTableHeader(PdfPTable table, String[] headers) {
        for (String header : headers) {
            PdfPCell cell = new PdfPCell(new Phrase(header, HEADER_FONT));
            cell.setBackgroundColor(new Color(243, 244, 246));
            cell.setPadding(8);
            cell.setBorderColor(new Color(229, 231, 235));
            table.addCell(cell);
        }
    }

    private void addCell(PdfPTable table, String text, Font font, int alignment) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setPadding(6);
        cell.setBorderColor(new Color(229, 231, 235));
        cell.setHorizontalAlignment(alignment);
        table.addCell(cell);
    }

    private String formatCurrency(BigDecimal amount) {
        if (amount == null) return "$0.00";
        return String.format("$%,.2f", amount);
    }
}
