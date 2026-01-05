const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const port = 3000;

// Middleware
app.use(cors()); // Allow requests from your React frontend
app.use(bodyParser.json({ limit: '50mb' })); // Increase limit for Base64 images

// Database Connection Pool
// REPLACE these values with your actual Navicat/MySQL credentials
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '123456', // 修改为你的数据库密码
  database: process.env.DB_NAME || 'lab_db',     // 修改为你的数据库名
  waitForConnections: true,
  connectionLimit: 50, // Support 50 concurrent connections
  queueLimit: 0
});

const promisePool = pool.promise();

// Check connection on startup
pool.getConnection((err, connection) => {
  if (err) {
    console.error('Error connecting to MySQL:', err);
  } else {
    console.log('Database connected successfully!');
    connection.release();
  }
});

// --- API Routes ---

// 1. Student Login
app.post('/api/students/login', async (req, res) => {
  const { name, studentId } = req.body;
  
  if (!name || !studentId) {
    return res.status(400).json({ error: 'Name and Student ID are required' });
  }

  try {
    // Insert student, if ID exists, update name (handle re-login)
    const sql = `
      INSERT INTO students (student_id, name) 
      VALUES (?, ?) 
      ON DUPLICATE KEY UPDATE name = VALUES(name)
    `;
    await promisePool.execute(sql, [studentId, name]);
    console.log(`Student login: ${name} (${studentId})`);
    res.json({ success: true, message: 'Login successful' });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

// 2. Submit Image & AI Feedback (Stage 1 & 3)
app.post('/api/submissions/image', async (req, res) => {
  const { studentId, stage, image, passed, feedback } = req.body;

  try {
    const sql = `
      INSERT INTO stage_submissions (student_id, stage_type, image_data, is_passed, ai_feedback)
      VALUES (?, ?, ?, ?, ?)
    `;
    // Note: 'image' is the Base64 string
    await promisePool.execute(sql, [studentId, stage, image, passed, feedback]);
    console.log(`Image submitted for ${studentId} - ${stage}`);
    res.json({ success: true });
  } catch (error) {
    console.error('Image submission error:', error);
    res.status(500).json({ error: 'Failed to save submission' });
  }
});

// 3. Submit Answers (Stage 2)
app.post('/api/submissions/answers', async (req, res) => {
  const { studentId, stage, answers } = req.body;

  try {
    const sql = `
      INSERT INTO stage_submissions (student_id, stage_type, answers_json)
      VALUES (?, ?, ?)
    `;
    // Store answers object as a JSON string
    await promisePool.execute(sql, [studentId, stage, JSON.stringify(answers)]);
    console.log(`Answers submitted for ${studentId}`);
    res.json({ success: true });
  } catch (error) {
    console.error('Answers submission error:', error);
    res.status(500).json({ error: 'Failed to save answers' });
  }
});

// 4. Submit Measurements (Stage 4)
app.post('/api/submissions/measurements', async (req, res) => {
  const { studentId, measurements, passed } = req.body;
  const { dt, R, C } = measurements;

  try {
    const sql = `
      INSERT INTO measurements (student_id, dt_value, r_value, c_value, is_correct)
      VALUES (?, ?, ?, ?, ?)
    `;
    await promisePool.execute(sql, [studentId, dt, R, C, passed]);
    console.log(`Measurements submitted for ${studentId}`);
    res.json({ success: true });
  } catch (error) {
    console.error('Measurements submission error:', error);
    res.status(500).json({ error: 'Failed to save measurements' });
  }
});

app.listen(port, () => {
  console.log(`Backend server running at http://localhost:${port}`);
});