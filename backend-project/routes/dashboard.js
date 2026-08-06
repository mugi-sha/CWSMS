const router = require('express').Router();
const db     = require('../config/db');
const auth   = require('../middleware/auth');

router.get('/dashboard/stats', auth, async (_req, res) => {
  const today = new Date().toISOString().slice(0, 10);

  const [[{ totalCars }]]      = await db.query('SELECT COUNT(*) AS totalCars FROM Car');
  const [[{ totalRevenue }]]   = await db.query('SELECT COALESCE(SUM(AmountPaid),0) AS totalRevenue FROM Payment');
  const [[{ totalPayments }]]  = await db.query('SELECT COUNT(*) AS totalPayments FROM Payment');
  const [[{ totalServices }]]  = await db.query('SELECT COUNT(*) AS totalServices FROM ServicePackage');
  const [[{ todayServices }]]  = await db.query(
    'SELECT COUNT(*) AS todayServices FROM ServicePackage WHERE ServiceDate = ?', [today]
  );

  res.json({
    totalCars, totalRevenue: Number(totalRevenue),
    totalPayments, totalServices, todayServices,
  });
});

module.exports = router;
