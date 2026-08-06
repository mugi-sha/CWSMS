const router = require('express').Router();
const db     = require('../config/db');
const auth   = require('../middleware/auth');

// GET /api/cars
router.get('/cars', auth, async (_req, res) => {
  const [rows] = await db.query('SELECT * FROM Car ORDER BY created_at DESC');
  res.json(rows);
});

// POST /api/cars
router.post('/cars', auth, async (req, res) => {
  const { plateNumber, carType, carSize, driverName, phoneNumber } = req.body;
  if (!plateNumber || !carType || !carSize || !driverName || !phoneNumber)
    return res.status(400).json({ error: 'All fields are required' });

  await db.query(
    'INSERT INTO Car (PlateNumber, CarType, CarSize, DriverName, PhoneNumber) VALUES (?,?,?,?,?)',
    [plateNumber, carType, carSize, driverName, phoneNumber]
  );
  const [rows] = await db.query('SELECT * FROM Car WHERE PlateNumber = ?', [plateNumber]);
  res.status(201).json(rows[0]);
});

module.exports = router;
