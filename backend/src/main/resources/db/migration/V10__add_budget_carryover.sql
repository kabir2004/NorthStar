ALTER TABLE budgets
ADD COLUMN carryover_amount DECIMAL(15,2) DEFAULT 0.00 AFTER amount,
ADD COLUMN enable_carryover BOOLEAN DEFAULT FALSE AFTER is_system;
