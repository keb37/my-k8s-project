const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'tododb',
  port: process.env.DB_PORT || 5432,
});

// สร้าง Table อัตโนมัติเมื่อเริ่มเปิด Server
pool.query(`
  CREATE TABLE IF NOT EXISTS todos (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL
  )
`).catch(err => console.error('Error creating table:', err));

// CRUD Endpoints
app.get('/api/todos', async (req, res) => {
  const result = await pool.query('SELECT * FROM todos ORDER BY id ASC');
  res.json(result.rows);
});

app.post('/api/todos', async (req, res) => {
  const { title } = req.body;
  const result = await pool.query('INSERT INTO todos (title) VALUES ($1) RETURNING *', [title]);
  res.json(result.rows[0]);
});

app.put('/api/todos/:id', async (req, res) => {
  const { id } = req.params;
  const { title } = req.body;
  const result = await pool.query('UPDATE todos SET title = $1 WHERE id = $2 RETURNING *', [title, id]);
  res.json(result.rows[0]);
});

app.delete('/api/todos/:id', async (req, res) => {
  const { id } = req.params;
  await pool.query('DELETE FROM todos WHERE id = $1', [id]);
  res.json({ message: 'Deleted successfully' });
});

app.listen(5000, () => console.log('Backend running on port 5000'));