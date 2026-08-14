-- POBO ERP PostgreSQL Schema

CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    role_label VARCHAR(100),
    email_notification VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS customers (
    id VARCHAR(50) PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    phone VARCHAR(50),
    email VARCHAR(100),
    address TEXT,
    total_spent DECIMAL(18, 2) DEFAULT 0,
    transaction_count INT DEFAULT 0,
    loyalty_points INT DEFAULT 0,
    loyalty_tier VARCHAR(50) DEFAULT 'Bronze',
    piutang_balance DECIMAL(18, 2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(50) PRIMARY KEY,
    sku VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    price DECIMAL(18, 2) DEFAULT 0,
    cost_price DECIMAL(18, 2) DEFAULT 0,
    stock INT DEFAULT 0,
    category VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pos_shifts (
    id VARCHAR(50) PRIMARY KEY,
    shift_number VARCHAR(100) UNIQUE NOT NULL,
    cashier_id VARCHAR(50) NOT NULL,
    cashier_name VARCHAR(100) NOT NULL,
    opened_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    closed_at TIMESTAMP,
    starting_cash DECIMAL(18, 2) DEFAULT 0,
    cash_sales_total DECIMAL(18, 2) DEFAULT 0,
    transfer_sales_total DECIMAL(18, 2) DEFAULT 0,
    dp_sales_total DECIMAL(18, 2) DEFAULT 0,
    expected_cash DECIMAL(18, 2) DEFAULT 0,
    actual_cash DECIMAL(18, 2),
    difference DECIMAL(18, 2),
    status VARCHAR(20) DEFAULT 'open',
    notes TEXT
);

CREATE TABLE IF NOT EXISTS pos_orders (
    id VARCHAR(50) PRIMARY KEY,
    pos_number VARCHAR(100) UNIQUE NOT NULL,
    pos_type VARCHAR(20) NOT NULL, -- 'inhouse' or 'mitra'
    customer_id VARCHAR(50),
    customer_name VARCHAR(150) NOT NULL,
    customer_phone VARCHAR(50),
    date_created TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    subtotal DECIMAL(18, 2) DEFAULT 0,
    discount DECIMAL(18, 2) DEFAULT 0,
    grand_total DECIMAL(18, 2) DEFAULT 0,
    paid_amount DECIMAL(18, 2) DEFAULT 0,
    remaining_balance DECIMAL(18, 2) DEFAULT 0,
    payment_status VARCHAR(50) DEFAULT 'Lunas',
    payment_type VARCHAR(50) DEFAULT 'Cash',
    transfer_proof_url TEXT,
    transfer_ref_no VARCHAR(100),
    ai_validation_status VARCHAR(50) DEFAULT 'validated',
    ai_validation_notes TEXT,
    shift_id VARCHAR(50),
    cashier_name VARCHAR(100),
    is_po_generated BOOLEAN DEFAULT FALSE,
    vendor_po_id VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS pos_order_items (
    id VARCHAR(50) PRIMARY KEY,
    pos_order_id VARCHAR(50) REFERENCES pos_orders(id) ON DELETE CASCADE,
    product_id VARCHAR(50),
    sku VARCHAR(100),
    product_name VARCHAR(200) NOT NULL,
    qty INT DEFAULT 1,
    unit_price DECIMAL(18, 2) DEFAULT 0,
    subtotal DECIMAL(18, 2) DEFAULT 0,
    cost_price DECIMAL(18, 2) DEFAULT 0
);

CREATE TABLE IF NOT EXISTS design_orders (
    id VARCHAR(50) PRIMARY KEY,
    order_number VARCHAR(100) UNIQUE NOT NULL,
    source VARCHAR(50) NOT NULL, -- 'Jubelio', 'POS Inhouse', 'POS Mitra'
    customer_name VARCHAR(150) NOT NULL,
    date_created TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) DEFAULT 'Pending Design',
    design_file TEXT,
    uploaded_at TIMESTAMP,
    mismatch_reason TEXT
);

CREATE TABLE IF NOT EXISTS design_items (
    id VARCHAR(50) PRIMARY KEY,
    design_order_id VARCHAR(50) REFERENCES design_orders(id) ON DELETE CASCADE,
    product_name VARCHAR(200) NOT NULL,
    sku VARCHAR(100),
    sales_qty INT DEFAULT 0, -- Secret Qty
    designer_qty INT DEFAULT 0,
    is_extra_sku BOOLEAN DEFAULT FALSE,
    unit_price DECIMAL(18, 2) DEFAULT 0
);

CREATE TABLE IF NOT EXISTS vendor_pos (
    id VARCHAR(50) PRIMARY KEY,
    po_number VARCHAR(100) UNIQUE NOT NULL,
    pos_order_ref VARCHAR(100) NOT NULL,
    vendor_name VARCHAR(200) NOT NULL,
    date_created TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) DEFAULT 'Draft PO Issued',
    total_items INT DEFAULT 0,
    total_cost DECIMAL(18, 2) DEFAULT 0
);

CREATE TABLE IF NOT EXISTS vendor_po_items (
    id VARCHAR(50) PRIMARY KEY,
    vendor_po_id VARCHAR(50) REFERENCES vendor_pos(id) ON DELETE CASCADE,
    product_name VARCHAR(200) NOT NULL,
    sku VARCHAR(100),
    qty INT DEFAULT 1,
    cost_price DECIMAL(18, 2) DEFAULT 0,
    subtotal DECIMAL(18, 2) DEFAULT 0
);
