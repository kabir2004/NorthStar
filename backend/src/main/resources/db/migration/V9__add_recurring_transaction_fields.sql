-- Add category, transaction type, description, and last processed date to recurring_transactions
ALTER TABLE recurring_transactions
ADD COLUMN category_id BIGINT NULL AFTER user_id,
ADD COLUMN transaction_type ENUM('INCOME', 'EXPENSE') NOT NULL DEFAULT 'EXPENSE' AFTER type,
ADD COLUMN description VARCHAR(500) NULL AFTER is_active,
ADD COLUMN last_processed_date DATE NULL AFTER description,
ADD CONSTRAINT fk_recurring_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL;

-- Fix frequency ENUM to include DAILY (missing from V6)
ALTER TABLE recurring_transactions
MODIFY COLUMN frequency ENUM('DAILY', 'WEEKLY', 'BI_WEEKLY', 'MONTHLY', 'YEARLY') NOT NULL;
