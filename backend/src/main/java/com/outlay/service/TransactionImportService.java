package com.outlay.service;

import com.outlay.dto.response.CsvImportResponse;
import com.outlay.exception.BadRequestException;
import com.outlay.model.Category;
import com.outlay.model.MerchantRule;
import com.outlay.model.Transaction;
import com.outlay.model.User;
import com.outlay.model.enums.TransactionType;
import com.outlay.repository.CategoryRepository;
import com.outlay.repository.MerchantRuleRepository;
import com.outlay.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class TransactionImportService {

    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;
    private final MerchantRuleRepository merchantRuleRepository;
    private final UserService userService;

    /**
     * Imports transactions from a CSV file. Expected columns (matching export format):
     * Date, Type, Amount, Category, Description, Merchant
     */
    @Transactional
    public CsvImportResponse importCsv(Long userId, MultipartFile file,
                                        String dateFormat, boolean skipFirstRow) {
        validateFile(file);
        User user = userService.getUserById(userId);
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern(dateFormat);
        List<MerchantRule> merchantRules = merchantRuleRepository.findByUserIdOrderByCreatedAtDesc(userId);

        List<String> errors = new ArrayList<>();
        int totalRows = 0;
        int importedCount = 0;
        int skippedCount = 0;
        int autoCategorizedCount = 0;

        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {

            String line;
            int lineNumber = 0;

            while ((line = reader.readLine()) != null) {
                lineNumber++;

                if (skipFirstRow && lineNumber == 1) {
                    continue;
                }

                if (line.isBlank()) {
                    continue;
                }

                totalRows++;

                try {
                    String[] fields = parseCsvLine(line);
                    if (fields.length < 3) {
                        errors.add("Row " + lineNumber + ": insufficient columns (need at least Date, Type, Amount)");
                        skippedCount++;
                        continue;
                    }

                    LocalDate date = parseDate(fields[0].trim(), formatter, lineNumber);
                    TransactionType type = parseType(fields[1].trim(), lineNumber);
                    BigDecimal amount = parseAmount(fields[2].trim(), lineNumber);

                    String categoryName = fields.length > 3 ? fields[3].trim() : "";
                    String description = fields.length > 4 ? fields[4].trim() : "";
                    String merchantName = fields.length > 5 ? fields[5].trim() : "";

                    Category category = resolveImportCategory(userId, categoryName, merchantName, merchantRules);
                    boolean wasAutoCategorized = category != null && categoryName.isEmpty();

                    Transaction transaction = Transaction.builder()
                            .user(user)
                            .category(category)
                            .amount(amount)
                            .type(type)
                            .description(description.isEmpty() ? null : description)
                            .merchantName(merchantName.isEmpty() ? null : merchantName)
                            .transactionDate(date)
                            .isRecurring(false)
                            .build();

                    transactionRepository.save(transaction);
                    importedCount++;

                    if (wasAutoCategorized) {
                        autoCategorizedCount++;
                    }

                } catch (Exception e) {
                    errors.add("Row " + lineNumber + ": " + e.getMessage());
                    skippedCount++;
                }
            }

        } catch (BadRequestException e) {
            throw e;
        } catch (Exception e) {
            throw new BadRequestException("Failed to read CSV file: " + e.getMessage());
        }

        log.info("CSV import for user {}: {} imported, {} skipped, {} auto-categorized out of {} rows",
                userId, importedCount, skippedCount, autoCategorizedCount, totalRows);

        return CsvImportResponse.builder()
                .totalRows(totalRows)
                .importedCount(importedCount)
                .skippedCount(skippedCount)
                .autoCategorizedCount(autoCategorizedCount)
                .errors(errors)
                .build();
    }

    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("CSV file is required");
        }

        String filename = file.getOriginalFilename();
        if (filename != null && !filename.toLowerCase().endsWith(".csv")) {
            String contentType = file.getContentType();
            if (contentType != null && !contentType.contains("csv") && !contentType.contains("text/plain")) {
                throw new BadRequestException("File must be a CSV file");
            }
        }
    }

    /**
     * Resolves category for an imported row. Tries explicit name first,
     * then merchant rule matching.
     */
    private Category resolveImportCategory(Long userId, String categoryName,
                                            String merchantName, List<MerchantRule> merchantRules) {
        if (!categoryName.isEmpty()) {
            return categoryRepository.findByNameForUser(categoryName, userId).orElse(null);
        }

        if (!merchantName.isEmpty()) {
            String merchantLower = merchantName.toLowerCase();
            for (MerchantRule rule : merchantRules) {
                if (merchantLower.contains(rule.getMerchantPattern().toLowerCase())) {
                    return rule.getCategory();
                }
            }
        }

        return null;
    }

    /**
     * Parses a CSV line handling quoted fields with commas.
     */
    private String[] parseCsvLine(String line) {
        List<String> fields = new ArrayList<>();
        boolean inQuotes = false;
        StringBuilder current = new StringBuilder();

        for (int i = 0; i < line.length(); i++) {
            char c = line.charAt(i);

            if (c == '"') {
                if (inQuotes && i + 1 < line.length() && line.charAt(i + 1) == '"') {
                    current.append('"');
                    i++;
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (c == ',' && !inQuotes) {
                fields.add(current.toString());
                current = new StringBuilder();
            } else {
                current.append(c);
            }
        }
        fields.add(current.toString());

        return fields.toArray(new String[0]);
    }

    private LocalDate parseDate(String value, DateTimeFormatter formatter, int lineNumber) {
        try {
            return LocalDate.parse(value, formatter);
        } catch (DateTimeParseException e) {
            throw new IllegalArgumentException("invalid date '" + value + "'");
        }
    }

    private TransactionType parseType(String value, int lineNumber) {
        try {
            return TransactionType.valueOf(value.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("invalid type '" + value + "' (expected INCOME or EXPENSE)");
        }
    }

    private BigDecimal parseAmount(String value, int lineNumber) {
        try {
            String cleaned = value.replace("$", "").replace(",", "").trim();
            BigDecimal amount = new BigDecimal(cleaned);
            if (amount.compareTo(BigDecimal.ZERO) <= 0) {
                throw new IllegalArgumentException("amount must be positive");
            }
            return amount;
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("invalid amount '" + value + "'");
        }
    }
}
