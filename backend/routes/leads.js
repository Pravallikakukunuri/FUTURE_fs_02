const express = require('express');
const db = require('../config/db');
const requireAuth = require('../middleware/auth');
const router = express.Router();

// GET /api/leads — list all leads (with optional filter)
router.get('/', requireAuth, async (req, res) => {
  const { status, search } = req.query;
  let query = 'SELECT * FROM leads WHERE 1=1';
  const params = [];

  if (status && status !== 'all') {
    query += ' AND status = ?';
    params.push(status);
  }
  if (search) {
    query += ' AND (name LIKE ? OR email LIKE ? OR source LIKE ?)';
    const like = `%${search}%`;
    params.push(like, like, like);
  }

  query += ' ORDER BY created_at DESC';

  try {
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch leads.' });
  }
});

// GET /api/leads/:id
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM leads WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Lead not found.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// POST /api/leads — create new lead
router.post('/', requireAuth, async (req, res) => {
  const { name, email, phone, source, status, notes } = req.body;
  if (!name || !email) return res.status(400).json({ error: 'Name and email are required.' });

  try {
    const [result] = await db.query(
      'INSERT INTO leads (name, email, phone, source, status, notes) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, phone || null, source || 'Website', status || 'new', notes || null]
    );
    const [newLead] = await db.query('SELECT * FROM leads WHERE id = ?', [result.insertId]);
    res.status(201).json(newLead[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ error: 'A lead with this email already exists.' });
    console.error(err);
    res.status(500).json({ error: 'Failed to create lead.' });
  }
});

// PUT /api/leads/:id — update lead
router.put('/:id', requireAuth, async (req, res) => {
  const { name, email, phone, source, status, notes } = req.body;
  if (!name || !email) return res.status(400).json({ error: 'Name and email are required.' });

  try {
    await db.query(
      'UPDATE leads SET name=?, email=?, phone=?, source=?, status=?, notes=?, updated_at=NOW() WHERE id=?',
      [name, email, phone || null, source || 'Website', status, notes || null, req.params.id]
    );
    const [updated] = await db.query('SELECT * FROM leads WHERE id = ?', [req.params.id]);
    if (updated.length === 0) return res.status(404).json({ error: 'Lead not found.' });
    res.json(updated[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update lead.' });
  }
});

// PATCH /api/leads/:id/status — quick status update
router.patch('/:id/status', requireAuth, async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['new', 'contacted', 'converted', 'lost'];
  if (!validStatuses.includes(status))
    return res.status(400).json({ error: 'Invalid status value.' });

  try {
    await db.query('UPDATE leads SET status=?, updated_at=NOW() WHERE id=?', [status, req.params.id]);
    res.json({ message: 'Status updated.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update status.' });
  }
});

// DELETE /api/leads/:id
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM leads WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Lead not found.' });
    res.json({ message: 'Lead deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete lead.' });
  }
});

// GET /api/leads/stats/summary
router.get('/stats/summary', requireAuth, async (req, res) => {
  try {
    const [total] = await db.query('SELECT COUNT(*) as count FROM leads');
    const [byStatus] = await db.query('SELECT status, COUNT(*) as count FROM leads GROUP BY status');
    const [thisMonth] = await db.query(
      'SELECT COUNT(*) as count FROM leads WHERE MONTH(created_at)=MONTH(NOW()) AND YEAR(created_at)=YEAR(NOW())'
    );
    res.json({
      total: total[0].count,
      thisMonth: thisMonth[0].count,
      byStatus: byStatus.reduce((acc, row) => { acc[row.status] = row.count; return acc; }, {})
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats.' });
  }
});

module.exports = router;
