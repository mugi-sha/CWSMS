const router = require('express').Router();
const db     = require('../config/db');
const auth   = require('../middleware/auth');

// GET /api/reports/daily?date=YYYY-MM-DD
router.get('/reports/daily', auth, async (req, res) => {
  const { date } = req.query;
  let sql = `
    SELECT
      c.PlateNumber  AS plateNumber,
      p.PackageName  AS packageName,
      p.PackageDescription AS packageDescription,
      pay.AmountPaid AS amountPaid,
      pay.PaymentDate AS paymentDate,
      c.DriverName   AS driverName
    FROM Payment pay
    INNER JOIN ServicePackage sp ON pay.RecordNumber = sp.RecordNumber
    INNER JOIN Car c             ON sp.PlateNumber  = c.PlateNumber
    INNER JOIN Package p         ON sp.PackageNumber = p.PackageNumber
  `;
  const params = [];
  if (date) { sql += ' WHERE pay.PaymentDate = ?'; params.push(date); }
  sql += ' ORDER BY pay.PaymentDate DESC';

  const [rows] = await db.query(sql, params);
  res.json(rows.map(r => ({ ...r, amountPaid: Number(r.amountPaid) })));
});

// GET /api/reports/bill/:servicePackageId
router.get('/reports/bill/:id', auth, async (req, res) => {
  const [rows] = await db.query(`
    SELECT
      sp.RecordNumber  AS servicePackageId,
      sp.ServiceDate,
      c.PlateNumber, c.CarType, c.CarSize, c.DriverName, c.PhoneNumber,
      p.PackageNumber, p.PackageName, p.PackageDescription, p.PackagePrice,
      pay.PaymentNumber, pay.AmountPaid, pay.PaymentDate
    FROM ServicePackage sp
    LEFT JOIN Car c     ON sp.PlateNumber  = c.PlateNumber
    LEFT JOIN Package p ON sp.PackageNumber = p.PackageNumber
    LEFT JOIN Payment pay ON sp.RecordNumber = pay.RecordNumber
    WHERE sp.RecordNumber = ?`, [req.params.id]);

  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  const r = rows[0];
  res.json({
    servicePackageId: r.servicePackageId,
    serviceDate: r.ServiceDate,
    car: { plateNumber: r.PlateNumber, carType: r.CarType, carSize: r.CarSize, driverName: r.DriverName, phoneNumber: r.PhoneNumber },
    package: { id: r.PackageNumber, packageName: r.PackageName, packageDescription: r.PackageDescription, packagePrice: Number(r.PackagePrice) },
    payment: r.PaymentNumber ? { id: r.PaymentNumber, amountPaid: Number(r.AmountPaid), paymentDate: r.PaymentDate } : null,
  });
});

module.exports = router;
