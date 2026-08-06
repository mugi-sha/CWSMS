const router = require('express').Router();
const db     = require('../config/db');
const auth   = require('../middleware/auth');

// GET /api/packages
router.get('/packages', auth, async (_req, res) => {
  const [rows] = await db.query('SELECT * FROM Package ORDER BY PackageNumber');
  res.json(rows.map(p => ({ ...p, PackagePrice: Number(p.PackagePrice) })));
});

// POST /api/packages
router.post('/packages', auth, async (req, res) => {
  const { packageName, packageDescription, packagePrice } = req.body;
  if (!packageName || !packageDescription || !packagePrice)
    return res.status(400).json({ error: 'All fields are required' });

  const [result] = await db.query(
    'INSERT INTO Package (PackageName, PackageDescription, PackagePrice) VALUES (?,?,?)',
    [packageName, packageDescription, packagePrice]
  );
  const [rows] = await db.query('SELECT * FROM Package WHERE PackageNumber = ?', [result.insertId]);
  res.status(201).json({ ...rows[0], PackagePrice: Number(rows[0].PackagePrice) });
});

module.exports = router;
