-- ============================================
-- INVENTORY MANAGEMENT SYSTEM - MARIA DB SCHEMA
-- ============================================

-- Create database
CREATE DATABASE IF NOT EXISTS inventory_system_lara 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE inventory_system_lara;

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    email_verified_at TIMESTAMP NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'manager', 'staff') DEFAULT 'staff',
    is_active BOOLEAN DEFAULT TRUE,
    remember_token VARCHAR(100) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- CATEGORIES TABLE
-- ============================================
CREATE TABLE categories (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT NULL,
    icon VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- WAREHOUSES TABLE
-- ============================================
CREATE TABLE warehouses (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) NOT NULL UNIQUE,
    address TEXT NULL,
    city VARCHAR(100) NULL,
    state VARCHAR(100) NULL,
    country VARCHAR(100) NULL,
    postal_code VARCHAR(20) NULL,
    contact_person VARCHAR(255) NULL,
    contact_phone VARCHAR(50) NULL,
    contact_email VARCHAR(255) NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_code (code),
    INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- SUPPLIERS TABLE
-- ============================================
CREATE TABLE suppliers (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    contact_person VARCHAR(255) NULL,
    phone VARCHAR(50) NULL,
    email VARCHAR(255) NULL,
    address TEXT NULL,
    city VARCHAR(100) NULL,
    state VARCHAR(100) NULL,
    country VARCHAR(100) NULL,
    postal_code VARCHAR(20) NULL,
    tax_number VARCHAR(100) NULL,
    notes TEXT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- PRODUCTS TABLE
-- ============================================
CREATE TABLE products (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    sku VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    description TEXT NULL,
    category_id BIGINT UNSIGNED NOT NULL,
    supplier_id BIGINT UNSIGNED NULL,
    price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    cost_price DECIMAL(10, 2) NULL DEFAULT 0.00,
    image_path VARCHAR(255) NULL,
    reorder_level INT DEFAULT 10,
    weight DECIMAL(8, 2) NULL,
    dimensions VARCHAR(100) NULL,
    barcode VARCHAR(100) NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_by BIGINT UNSIGNED NOT NULL,
    updated_by BIGINT UNSIGNED NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_sku (sku),
    INDEX idx_name (name),
    INDEX idx_category (category_id),
    INDEX idx_supplier (supplier_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- STOCKS TABLE
-- ============================================
CREATE TABLE stocks (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT UNSIGNED NOT NULL,
    warehouse_id BIGINT UNSIGNED NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    min_stock_level INT DEFAULT 5,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE,
    UNIQUE KEY unique_product_warehouse (product_id, warehouse_id),
    INDEX idx_product (product_id),
    INDEX idx_warehouse (warehouse_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- STOCK MOVEMENTS TABLE
-- ============================================
CREATE TABLE stock_movements (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT UNSIGNED NOT NULL,
    warehouse_id BIGINT UNSIGNED NOT NULL,
    movement_type ENUM('in', 'out', 'transfer', 'adjustment', 'return') NOT NULL,
    quantity INT NOT NULL,
    reference_type VARCHAR(50) NULL,
    reference_id BIGINT UNSIGNED NULL,
    notes TEXT NULL,
    performed_by BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE,
    FOREIGN KEY (performed_by) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_product (product_id),
    INDEX idx_warehouse (warehouse_id),
    INDEX idx_type (movement_type),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- PASSWORD RESET TABLE
-- ============================================
CREATE TABLE password_reset_tokens (
    email VARCHAR(255) NOT NULL,
    token VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (email),
    INDEX idx_token (token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- PERSONAL ACCESS TOKENS (for Sanctum)
-- ============================================
CREATE TABLE personal_access_tokens (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    tokenable_type VARCHAR(255) NOT NULL,
    tokenable_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(255) NOT NULL,
    token VARCHAR(64) NOT NULL UNIQUE,
    abilities TEXT NULL,
    last_used_at TIMESTAMP NULL,
    expires_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tokenable (tokenable_type, tokenable_id),
    INDEX idx_token (token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- INSERT DEFAULT DATA
-- ============================================

-- Default admin user (password: admin123)
INSERT INTO users (name, email, password, role, is_active, created_at, updated_at) 
VALUES (
    'System Administrator',
    'admin@inventory.com',
    '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- bcrypt('admin123')
    'admin',
    TRUE,
    NOW(),
    NOW()
);

-- Default categories
INSERT INTO categories (name, description, created_at, updated_at) VALUES
('Electronics', 'Electronic devices and accessories', NOW(), NOW()),
('Clothing', 'Apparel and fashion items', NOW(), NOW()),
('Food & Beverages', 'Food products and drinks', NOW(), NOW()),
('Home & Kitchen', 'Household items and kitchenware', NOW(), NOW()),
('Books & Media', 'Books, CDs, DVDs and media', NOW(), NOW());

-- Default warehouse
INSERT INTO warehouses (name, code, address, city, is_active, created_at, updated_at) VALUES
('Main Warehouse', 'WH001', '123 Storage Street', 'New York', TRUE, NOW(), NOW());

-- ============================================
-- VIEWS FOR REPORTS
-- ============================================

-- Product stock summary view
CREATE OR REPLACE VIEW product_stock_summary AS
SELECT 
    p.id,
    p.sku,
    p.name,
    p.price,
    p.cost_price,
    c.name as category_name,
    COALESCE(SUM(s.quantity), 0) as total_stock,
    COUNT(DISTINCT s.warehouse_id) as warehouse_count,
    CASE 
        WHEN COALESCE(SUM(s.quantity), 0) = 0 THEN 'out_of_stock'
        WHEN COALESCE(SUM(s.quantity), 0) <= p.reorder_level THEN 'low_stock'
        ELSE 'in_stock'
    END as stock_status
FROM products p
LEFT JOIN stocks s ON p.id = s.product_id
LEFT JOIN categories c ON p.category_id = c.id
WHERE p.is_active = TRUE
GROUP BY p.id, p.sku, p.name, p.price, p.cost_price, c.name, p.reorder_level;

-- Low stock alert view
CREATE OR REPLACE VIEW low_stock_alerts AS
SELECT 
    p.id,
    p.sku,
    p.name,
    p.reorder_level,
    s.warehouse_id,
    w.name as warehouse_name,
    s.quantity,
    s.min_stock_level,
    (s.min_stock_level - s.quantity) as shortage
FROM products p
INNER JOIN stocks s ON p.id = s.product_id
INNER JOIN warehouses w ON s.warehouse_id = w.id
WHERE s.quantity <= s.min_stock_level
AND p.is_active = TRUE
AND w.is_active = TRUE;

-- ============================================
-- STORED PROCEDURES
-- ============================================

DELIMITER $$

-- Adjust stock quantity
CREATE PROCEDURE adjust_stock(
    IN p_product_id BIGINT,
    IN p_warehouse_id BIGINT,
    IN p_quantity INT,
    IN p_movement_type VARCHAR(20),
    IN p_performed_by BIGINT,
    IN p_notes TEXT
)
BEGIN
    DECLARE current_qty INT;
    
    -- Get current stock
    SELECT quantity INTO current_qty
    FROM stocks
    WHERE product_id = p_product_id AND warehouse_id = p_warehouse_id
    FOR UPDATE;
    
    IF current_qty IS NULL THEN
        -- Create new stock record
        INSERT INTO stocks (product_id, warehouse_id, quantity)
        VALUES (p_product_id, p_warehouse_id, p_quantity);
        
        SET current_qty = p_quantity;
    ELSE
        -- Update existing stock
        IF p_movement_type = 'in' THEN
            UPDATE stocks 
            SET quantity = quantity + p_quantity
            WHERE product_id = p_product_id AND warehouse_id = p_warehouse_id;
        ELSEIF p_movement_type = 'out' THEN
            IF current_qty >= p_quantity THEN
                UPDATE stocks 
                SET quantity = quantity - p_quantity
                WHERE product_id = p_product_id AND warehouse_id = p_warehouse_id;
            ELSE
                SIGNAL SQLSTATE '45000' 
                SET MESSAGE_TEXT = 'Insufficient stock quantity';
            END IF;
        END IF;
    END IF;
    
    -- Record stock movement
    INSERT INTO stock_movements (
        product_id, 
        warehouse_id, 
        movement_type, 
        quantity, 
        performed_by, 
        notes
    ) VALUES (
        p_product_id,
        p_warehouse_id,
        p_movement_type,
        p_quantity,
        p_performed_by,
        p_notes
    );
    
    SELECT current_qty as previous_quantity, 
        (SELECT quantity FROM stocks WHERE product_id = p_product_id AND warehouse_id = p_warehouse_id) as new_quantity;
END$$

DELIMITER ;

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX idx_products_active ON products(is_active);
CREATE INDEX idx_stocks_quantity ON stocks(quantity);
CREATE INDEX idx_movements_date ON stock_movements(created_at);
CREATE INDEX idx_users_active ON users(is_active);

-- ============================================
-- END OF SCHEMA
-- ============================================