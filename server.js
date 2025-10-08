const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'anyhelp',
    password: process.env.DB_PASSWORD || 'password',
    port: process.env.DB_PORT || 5432,
});

// JWT Secret (use environment variable in production)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Invalid token' });
        }
        req.user = user;
        next();
    });
};

// Routes

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'AnyHelp API is running' });
});

// User registration
app.post('/api/auth/register', async (req, res) => {
    try {
        const { email, password, name, university, student_id } = req.body;

        // Check if user already exists
        const existingUser = await pool.query(
            'SELECT id FROM users WHERE email = $1',
            [email]
        );

        if (existingUser.rows.length > 0) {
            return res.status(400).json({ error: 'User already exists' });
        }

        // Hash password
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Create user
        const result = await pool.query(
            `INSERT INTO users (email, password_hash, name, university, student_id)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id, email, name, balance, rating, created_at`,
            [email, passwordHash, name, university, student_id]
        );

        const user = result.rows[0];

        // Generate JWT token
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(201).json({
            message: 'User created successfully',
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                balance: user.balance,
                rating: user.rating
            },
            token
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// User login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user
        const result = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const user = result.rows[0];

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password_hash);
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Generate JWT token
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            message: 'Login successful',
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                balance: user.balance,
                rating: user.rating
            },
            token
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get user profile
app.get('/api/user/profile', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, email, name, balance, rating, total_tasks_completed, created_at FROM users WHERE id = $1',
            [req.user.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Profile error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get all tasks
app.get('/api/tasks', async (req, res) => {
    try {
        const { category, status, lat, lng, radius } = req.query;
        let query = `
            SELECT 
                t.*,
                u1.name as poster_name,
                u1.rating as poster_rating,
                u2.name as doer_name
            FROM tasks t
            LEFT JOIN users u1 ON t.poster_id = u1.id
            LEFT JOIN users u2 ON t.doer_id = u2.id
            WHERE 1=1
        `;
        const params = [];
        let paramCount = 0;

        if (category && category !== 'all') {
            paramCount++;
            query += ` AND t.category = $${paramCount}`;
            params.push(category);
        }

        if (status) {
            paramCount++;
            query += ` AND t.status = $${paramCount}`;
            params.push(status);
        }

        // Add location-based filtering if coordinates provided
        if (lat && lng && radius) {
            query += `
                AND t.location_lat IS NOT NULL
                AND t.location_lng IS NOT NULL
                AND (
                    6371 * acos(
                        cos(radians($${paramCount + 1})) * 
                        cos(radians(t.location_lat)) * 
                        cos(radians(t.location_lng) - radians($${paramCount + 2})) + 
                        sin(radians($${paramCount + 1})) * 
                        sin(radians(t.location_lat))
                    )
                ) <= $${paramCount + 3}
            `;
            params.push(parseFloat(lat), parseFloat(lng), parseInt(radius));
        }

        query += ' ORDER BY t.created_at DESC';

        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        console.error('Tasks error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get single task
app.get('/api/tasks/:id', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT 
                t.*,
                u1.name as poster_name,
                u1.rating as poster_rating,
                u1.email as poster_email,
                u2.name as doer_name,
                u2.rating as doer_rating
            FROM tasks t
            LEFT JOIN users u1 ON t.poster_id = u1.id
            LEFT JOIN users u2 ON t.doer_id = u2.id
            WHERE t.id = $1`,
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Task not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Task error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Create new task
app.post('/api/tasks', authenticateToken, async (req, res) => {
    try {
        const {
            title,
            description,
            amount,
            category,
            deadline,
            location_lat,
            location_lng,
            location_address
        } = req.body;

        const result = await pool.query(
            `INSERT INTO tasks (title, description, amount, category, deadline, location_lat, location_lng, location_address, poster_id)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             RETURNING *`,
            [title, description, amount, category, deadline, location_lat, location_lng, location_address, req.user.userId]
        );

        res.status(201).json({
            message: 'Task created successfully',
            task: result.rows[0]
        });
    } catch (error) {
        console.error('Create task error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Accept task
app.patch('/api/tasks/:id/accept', authenticateToken, async (req, res) => {
    try {
        const taskId = req.params.id;
        const doerId = req.user.userId;

        // Check if task exists and is available
        const taskResult = await pool.query(
            'SELECT * FROM tasks WHERE id = $1 AND status = $2',
            [taskId, 'available']
        );

        if (taskResult.rows.length === 0) {
            return res.status(404).json({ error: 'Task not found or not available' });
        }

        const task = taskResult.rows[0];

        // Check if user is trying to accept their own task
        if (task.poster_id === doerId) {
            return res.status(400).json({ error: 'Cannot accept your own task' });
        }

        // Update task
        const result = await pool.query(
            'UPDATE tasks SET doer_id = $1, status = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
            [doerId, 'in_progress', taskId]
        );

        res.json({
            message: 'Task accepted successfully',
            task: result.rows[0]
        });
    } catch (error) {
        console.error('Accept task error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Complete task
app.patch('/api/tasks/:id/complete', authenticateToken, async (req, res) => {
    try {
        const taskId = req.params.id;
        const userId = req.user.userId;

        // Check if task exists and user is the poster or doer
        const taskResult = await pool.query(
            'SELECT * FROM tasks WHERE id = $1 AND (poster_id = $2 OR doer_id = $2)',
            [taskId, userId]
        );

        if (taskResult.rows.length === 0) {
            return res.status(404).json({ error: 'Task not found or access denied' });
        }

        const task = taskResult.rows[0];

        if (task.status !== 'in_progress') {
            return res.status(400).json({ error: 'Task is not in progress' });
        }

        // Update task status
        await pool.query(
            'UPDATE tasks SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
            ['completed', taskId]
        );

        // Update user task completion count
        await pool.query(
            'UPDATE users SET total_tasks_completed = total_tasks_completed + 1 WHERE id = $1',
            [task.doer_id]
        );

        res.json({ message: 'Task completed successfully' });
    } catch (error) {
        console.error('Complete task error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get user's tasks
app.get('/api/user/tasks', authenticateToken, async (req, res) => {
    try {
        const { type } = req.query; // 'posted' or 'accepted'
        const userId = req.user.userId;

        let query;
        if (type === 'posted') {
            query = `
                SELECT t.*, u.name as doer_name
                FROM tasks t
                LEFT JOIN users u ON t.doer_id = u.id
                WHERE t.poster_id = $1
                ORDER BY t.created_at DESC
            `;
        } else if (type === 'accepted') {
            query = `
                SELECT t.*, u.name as poster_name
                FROM tasks t
                LEFT JOIN users u ON t.poster_id = u.id
                WHERE t.doer_id = $1
                ORDER BY t.created_at DESC
            `;
        } else {
            query = `
                SELECT t.*, u1.name as poster_name, u2.name as doer_name
                FROM tasks t
                LEFT JOIN users u1 ON t.poster_id = u1.id
                LEFT JOIN users u2 ON t.doer_id = u2.id
                WHERE t.poster_id = $1 OR t.doer_id = $1
                ORDER BY t.created_at DESC
            `;
        }

        const result = await pool.query(query, [userId]);
        res.json(result.rows);
    } catch (error) {
        console.error('User tasks error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get messages for a conversation
app.get('/api/messages/:userId', authenticateToken, async (req, res) => {
    try {
        const otherUserId = req.params.userId;
        const currentUserId = req.user.userId;

        const result = await pool.query(
            `SELECT m.*, u.name as sender_name
             FROM messages m
             JOIN users u ON m.sender_id = u.id
             WHERE (m.sender_id = $1 AND m.receiver_id = $2)
                OR (m.sender_id = $2 AND m.receiver_id = $1)
             ORDER BY m.created_at ASC`,
            [currentUserId, otherUserId]
        );

        res.json(result.rows);
    } catch (error) {
        console.error('Messages error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Send message
app.post('/api/messages', authenticateToken, async (req, res) => {
    try {
        const { receiver_id, content, task_id } = req.body;
        const sender_id = req.user.userId;

        const result = await pool.query(
            `INSERT INTO messages (sender_id, receiver_id, content, task_id)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [sender_id, receiver_id, content, task_id]
        );

        res.status(201).json({
            message: 'Message sent successfully',
            message_data: result.rows[0]
        });
    } catch (error) {
        console.error('Send message error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get nearby tasks
app.get('/api/tasks/nearby', async (req, res) => {
    try {
        const { lat, lng, radius = 5 } = req.query;

        if (!lat || !lng) {
            return res.status(400).json({ error: 'Latitude and longitude are required' });
        }

        const result = await pool.query(
            `SELECT * FROM get_nearby_tasks($1, $2, $3)`,
            [parseFloat(lat), parseFloat(lng), parseInt(radius)]
        );

        res.json(result.rows);
    } catch (error) {
        console.error('Nearby tasks error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Unhandled error:', error);
    res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(port, () => {
    console.log(`AnyHelp API server running on port ${port}`);
});

module.exports = app;
