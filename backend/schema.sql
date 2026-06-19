-- ============================================================
-- Mini CRM Database Schema
-- Run this file once to set up your database
-- ============================================================

CREATE DATABASE IF NOT EXISTS mini_crm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE mini_crm;

-- Admins table
CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Leads table
CREATE TABLE IF NOT EXISTS leads (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(20),
  source ENUM('Website', 'Referral', 'Social Media', 'Email Campaign', 'Cold Call', 'Other') DEFAULT 'Website',
  status ENUM('new', 'contacted', 'converted', 'lost') DEFAULT 'new',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- Seed: Default admin user
-- Username: admin  |  Password: Admin@1234
-- CHANGE THIS PASSWORD after first login!
-- ============================================================
INSERT INTO admins (username, password_hash) VALUES
('admin', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy')
ON DUPLICATE KEY UPDATE username = username;

-- Seed: Sample leads for demo
INSERT INTO leads (name, email, phone, source, status, notes) VALUES
('Priya Sharma',    'priya.sharma@example.com',   '+91 98765 43210', 'Website',       'new',       'Interested in our web development services.'),
('Rahul Mehta',     'rahul.mehta@example.com',    '+91 87654 32109', 'Referral',      'contacted', 'Follow up scheduled for next Tuesday.'),
('Ananya Patel',    'ananya.patel@example.com',   '+91 76543 21098', 'Social Media',  'converted', 'Signed the contract. Project starts next month.'),
('Vikram Singh',    'vikram.singh@example.com',   '+91 65432 10987', 'Email Campaign','new',       'Downloaded our case study PDF.'),
('Meera Nair',      'meera.nair@example.com',     '+91 54321 09876', 'Cold Call',     'lost',      'Not interested at this time. May revisit Q3.'),
('Arjun Kapoor',    'arjun.kapoor@example.com',   '+91 43210 98765', 'Website',       'contacted', 'Demo call completed. Awaiting their budget approval.'),
('Sneha Reddy',     'sneha.reddy@example.com',    '+91 32109 87654', 'Referral',      'new',       'Referred by Ananya Patel.')
ON DUPLICATE KEY UPDATE name = name;
