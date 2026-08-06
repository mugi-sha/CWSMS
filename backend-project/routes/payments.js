const router = require('express').Router();
const db     = require('../config/db');
const auth   = require('../middleware/auth');

// GET /api/payments
router.get('/payments', auth, async (_req, res) => {
  const [rows] = await db.query('SELECT * FROM Payment ORDER BY created_at DESC');
  res.json(rows.map(p => ({ ...p, AmountPaid: Number(p.AmountPaid) })));
});

// POST /api/payments
router.post('/payments', auth, async (req, res) => {
  const { amountPaid, paymentDate, servicePackageId } = req.body;
  if (!amountPaid || !paymentDate || !servicePackageId)
    return res.status(400).json({ error: 'All fields are required' });

  const [result] = await db.query(
    'INSERT INTO Payment (AmountPaid, PaymentDate, RecordNumber) VALUES (?,?,?)',
    [amountPaid, paymentDate, servicePackageId]
  );
  const [rows] = await db.query('SELECT * FROM Payment WHERE PaymentNumber = ?', [result.insertId]);
  res.status(201).json({ ...rows[0], AmountPaid: Number(rows[0].AmountPaid) });
});

module.exports = router;
