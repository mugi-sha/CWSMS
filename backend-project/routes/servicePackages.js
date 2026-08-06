const router = require('express').Router();
const db     = require('../config/db');
const auth   = require('../middleware/auth');

const SELECT_SP = `
  SELECT
    sp.RecordNumber AS id,
    sp.ServiceDate,
    sp.PlateNumber,
    sp.PackageNumber,
    c.CarType, c.CarSize, c.DriverName, c.PhoneNumber,
    p.PackageName, p.PackageDescription, p.PackagePrice,
    pay.PaymentNumber, pay.AmountPaid, pay.PaymentDate
  FROM ServicePackage sp
  LEFT JOIN Car c ON sp.PlateNumber = c.PlateNumber
  LEFT JOIN Package p ON sp.PackageNumber = p.PackageNumber
  LEFT JOIN Payment pay ON sp.RecordNumber = pay.RecordNumber
`;

function formatRow(r) {
  return {
    id:           r.id,
    serviceDate:  r.ServiceDate,
    carPlateNumber: r.PlateNumber,
    packageId:    r.PackageNumber,
    car:  r.PlateNumber ? {
      plateNumber: r.PlateNumber, carType: r.CarType, carSize: r.CarSize,
      driverName: r.DriverName, phoneNumber: r.PhoneNumber
    } : null,
    package: r.PackageName ? {
      id: r.PackageNumber, packageName: r.PackageName,
      packageDescription: r.PackageDescription, packagePrice: Number(r.PackagePrice)
    } : null,
    payment: r.PaymentNumber ? {
      id: r.PaymentNumber, amountPaid: Number(r.AmountPaid),
      paymentDate: r.PaymentDate, servicePackageId: r.id
    } : null,
  };
}

// GET /api/service-packages
router.get('/service-packages', auth, async (_req, res) => {
  const [rows] = await db.query(SELECT_SP + ' ORDER BY sp.created_at DESC');
  res.json(rows.map(formatRow));
});

// POST /api/service-packages
router.post('/service-packages', auth, async (req, res) => {
  const { serviceDate, carPlateNumber, packageId } = req.body;
  if (!serviceDate || !carPlateNumber || !packageId)
    return res.status(400).json({ error: 'All fields are required' });

  const [result] = await db.query(
    'INSERT INTO ServicePackage (ServiceDate, PlateNumber, PackageNumber) VALUES (?,?,?)',
    [serviceDate, carPlateNumber, packageId]
  );
  const [rows] = await db.query(SELECT_SP + ' WHERE sp.RecordNumber = ?', [result.insertId]);
  res.status(201).json(formatRow(rows[0]));
});

// GET /api/service-packages/:id
router.get('/service-packages/:id', auth, async (req, res) => {
  const [rows] = await db.query(SELECT_SP + ' WHERE sp.RecordNumber = ?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  res.json(formatRow(rows[0]));
});

// PUT /api/service-packages/:id
router.put('/service-packages/:id', auth, async (req, res) => {
  const { serviceDate, carPlateNumber, packageId } = req.body;
  await db.query(
    'UPDATE ServicePackage SET ServiceDate=?, PlateNumber=?, PackageNumber=? WHERE RecordNumber=?',
    [serviceDate, carPlateNumber, packageId, req.params.id]
  );
  const [rows] = await db.query(SELECT_SP + ' WHERE sp.RecordNumber = ?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  res.json(formatRow(rows[0]));
});

// DELETE /api/service-packages/:id
router.delete('/service-packages/:id', auth, async (req, res) => {
  const [result] = await db.query(
    'DELETE FROM ServicePackage WHERE RecordNumber = ?', [req.params.id]
  );
  if (!result.affectedRows) return res.status(404).json({ error: 'Not found' });
  res.sendStatus(204);
});

module.exports = router;
