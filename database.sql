-- AnyHelp Database Schema
-- PostgreSQL Database Setup

-- Create database (run this separately)
-- CREATE DATABASE anyhelp;

-- Connect to the database
-- \c anyhelp;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    university VARCHAR(255),
    student_id VARCHAR(50),
    balance DECIMAL(10,2) DEFAULT 0.00,
    rating DECIMAL(3,2) DEFAULT 5.00,
    total_tasks_completed INTEGER DEFAULT 0,
    profile_picture_url VARCHAR(500),
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tasks table
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (category IN ('academic', 'errands', 'it_support', 'campus_services', 'other')),
    status VARCHAR(20) DEFAULT 'available' CHECK (status IN ('available', 'in_progress', 'completed', 'cancelled')),
    deadline TIMESTAMP NOT NULL,
    location_lat DECIMAL(10, 8),
    location_lng DECIMAL(11, 8),
    location_address TEXT,
    poster_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    doer_id UUID REFERENCES users(id) ON DELETE SET NULL,
    payment_id UUID,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Payments table
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    payer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    receiver_id UUID REFERENCES users(id) ON DELETE SET NULL,
    amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'released', 'refunded')),
    payment_method VARCHAR(20) CHECK (payment_method IN ('gcash', 'maya', 'card', 'bank_transfer')),
    paymongo_payment_intent_id VARCHAR(255),
    transaction_reference VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Messages table
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    receiver_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    task_id UUID REFERENCES tasks(id) ON DELETE SET NULL,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notifications table
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL CHECK (type IN ('task_posted', 'task_accepted', 'task_completed', 'payment_received', 'message_received', 'rating_received')),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    task_id UUID REFERENCES tasks(id) ON DELETE SET NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Ratings table
CREATE TABLE ratings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    rater_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    ratee_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Task categories table (for reference)
CREATE TABLE task_categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    icon VARCHAR(50),
    color VARCHAR(20)
);

-- Insert default categories
INSERT INTO task_categories (name, description, icon, color) VALUES
('academic', 'Academic help and tutoring', 'book', '#3b82f6'),
('errands', 'Running errands and deliveries', 'walking', '#10b981'),
('it_support', 'IT support and technical help', 'laptop', '#f59e0b'),
('campus_services', 'Campus services and events', 'building', '#8b5cf6'),
('other', 'Other miscellaneous tasks', 'question-circle', '#6b7280');

-- Indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_category ON tasks(category);
CREATE INDEX idx_tasks_poster_id ON tasks(poster_id);
CREATE INDEX idx_tasks_doer_id ON tasks(doer_id);
CREATE INDEX idx_tasks_deadline ON tasks(deadline);
CREATE INDEX idx_tasks_location ON tasks(location_lat, location_lng);
CREATE INDEX idx_messages_sender_receiver ON messages(sender_id, receiver_id);
CREATE INDEX idx_messages_task_id ON messages(task_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_payments_task_id ON payments(task_id);
CREATE INDEX idx_payments_status ON payments(status);

-- Triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Sample data (for testing)
INSERT INTO users (email, password_hash, name, university, student_id, balance, rating) VALUES
('john.doe@university.edu', '$2b$10$example_hash', 'John Doe', 'University of the Philippines', '2021-12345', 1500.00, 4.8),
('maria.santos@university.edu', '$2b$10$example_hash', 'Maria Santos', 'University of the Philippines', '2021-67890', 2300.00, 4.9),
('alex.rodriguez@university.edu', '$2b$10$example_hash', 'Alex Rodriguez', 'University of the Philippines', '2020-11111', 800.00, 4.7),
('sarah.lee@university.edu', '$2b$10$example_hash', 'Sarah Lee', 'University of the Philippines', '2022-22222', 1200.00, 4.6);

-- Sample tasks
INSERT INTO tasks (title, description, amount, category, deadline, location_lat, location_lng, location_address, poster_id) VALUES
('Help with Calculus Homework', 'Need assistance with integration problems for my calculus course. Should be familiar with basic integration techniques.', 500.00, 'academic', '2024-12-15 18:00:00', 14.6042, 120.9822, 'Main Campus Library', (SELECT id FROM users WHERE email = 'john.doe@university.edu')),
('Grocery Shopping', 'Need someone to buy groceries from the nearby supermarket. I''ll provide the list and payment.', 300.00, 'errands', '2024-12-14 16:00:00', 14.6042, 120.9822, 'Near Campus Gate', (SELECT id FROM users WHERE email = 'maria.santos@university.edu')),
('Fix Laptop Issues', 'My laptop is running slowly and has some software issues. Need someone with IT knowledge to help.', 800.00, 'it_support', '2024-12-16 20:00:00', 14.6042, 120.9822, 'Dormitory Building A', (SELECT id FROM users WHERE email = 'alex.rodriguez@university.edu')),
('Event Setup Assistant', 'Need help setting up for the university fair. Moving tables, chairs, and decorations.', 400.00, 'campus_services', '2024-12-13 09:00:00', 14.6042, 120.9822, 'University Auditorium', (SELECT id FROM users WHERE email = 'sarah.lee@university.edu'));

-- Views for common queries
CREATE VIEW task_details AS
SELECT 
    t.*,
    u1.name as poster_name,
    u1.rating as poster_rating,
    u2.name as doer_name,
    u2.rating as doer_rating,
    tc.description as category_description,
    tc.icon as category_icon,
    tc.color as category_color
FROM tasks t
LEFT JOIN users u1 ON t.poster_id = u1.id
LEFT JOIN users u2 ON t.doer_id = u2.id
LEFT JOIN task_categories tc ON t.category = tc.name;

CREATE VIEW user_stats AS
SELECT 
    u.id,
    u.name,
    u.email,
    u.balance,
    u.rating,
    u.total_tasks_completed,
    COUNT(DISTINCT t1.id) as tasks_posted,
    COUNT(DISTINCT t2.id) as tasks_accepted,
    COALESCE(SUM(p1.amount), 0) as total_earned,
    COALESCE(SUM(p2.amount), 0) as total_spent
FROM users u
LEFT JOIN tasks t1 ON u.id = t1.poster_id
LEFT JOIN tasks t2 ON u.id = t2.doer_id
LEFT JOIN payments p1 ON u.id = p1.receiver_id AND p1.status = 'released'
LEFT JOIN payments p2 ON u.id = p2.payer_id AND p2.status = 'paid'
GROUP BY u.id, u.name, u.email, u.balance, u.rating, u.total_tasks_completed;

-- Stored procedures
CREATE OR REPLACE FUNCTION get_nearby_tasks(
    user_lat DECIMAL(10,8),
    user_lng DECIMAL(11,8),
    radius_km INTEGER DEFAULT 5
)
RETURNS TABLE (
    id UUID,
    title VARCHAR(255),
    description TEXT,
    amount DECIMAL(10,2),
    category VARCHAR(50),
    distance_km DECIMAL(8,2),
    location_address TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        t.id,
        t.title,
        t.description,
        t.amount,
        t.category,
        ROUND(
            6371 * acos(
                cos(radians(user_lat)) * 
                cos(radians(t.location_lat)) * 
                cos(radians(t.location_lng) - radians(user_lng)) + 
                sin(radians(user_lat)) * 
                sin(radians(t.location_lat))
            )::DECIMAL(8,2), 2
        ) as distance_km,
        t.location_address
    FROM tasks t
    WHERE t.status = 'available'
    AND t.location_lat IS NOT NULL
    AND t.location_lng IS NOT NULL
    AND (
        6371 * acos(
            cos(radians(user_lat)) * 
            cos(radians(t.location_lat)) * 
            cos(radians(t.location_lng) - radians(user_lng)) + 
            sin(radians(user_lat)) * 
            sin(radians(t.location_lat))
        )
    ) <= radius_km
    ORDER BY distance_km;
END;
$$ LANGUAGE plpgsql;

-- Grant permissions (adjust as needed for your setup)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO your_app_user;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO your_app_user;
-- GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO your_app_user;
