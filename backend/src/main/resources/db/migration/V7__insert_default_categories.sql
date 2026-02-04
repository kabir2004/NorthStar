-- Income categories
INSERT IGNORE INTO categories (id, user_id, name, emoji, color, type, is_system) VALUES
(1, NULL, 'Salary', '💰', '#10B981', 'INCOME', TRUE),
(2, NULL, 'Business', '💼', '#3B82F6', 'INCOME', TRUE),
(3, NULL, 'Investments', '📈', '#0EA5E9', 'INCOME', TRUE),
(4, NULL, 'Gift', '🎁', '#EC4899', 'INCOME', TRUE),
(5, NULL, 'Other Income', '📥', '#6B7280', 'INCOME', TRUE);

-- Expense categories
INSERT IGNORE INTO categories (id, user_id, name, emoji, color, type, is_system) VALUES
(6, NULL, 'Food & Dining', '🍽️', '#F59E0B', 'EXPENSE', TRUE),
(7, NULL, 'Shopping', '🛒', '#EC4899', 'EXPENSE', TRUE),
(8, NULL, 'Entertainment', '🎬', '#8B5CF6', 'EXPENSE', TRUE),
(9, NULL, 'Software', '💻', '#6366F1', 'EXPENSE', TRUE),
(10, NULL, 'Travel', '✈️', '#14B8A6', 'EXPENSE', TRUE),
(11, NULL, 'Housing', '🏠', '#F97316', 'EXPENSE', TRUE),
(12, NULL, 'Utilities', '⚡', '#EAB308', 'EXPENSE', TRUE),
(13, NULL, 'Healthcare', '🏥', '#EF4444', 'EXPENSE', TRUE),
(14, NULL, 'Education', '📚', '#F97316', 'EXPENSE', TRUE),
(15, NULL, 'Other Expense', '📤', '#6B7280', 'EXPENSE', TRUE);
