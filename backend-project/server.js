require('dotenv').config();
const express = require('express');
const cors    = require('cors');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api', require('./routes/auth'));
app.use('/api', require('./routes/cars'));
app.use('/api', require('./routes/packages'));
app.use('/api', require('./routes/servicePackages'));
app.use('/api', require('./routes/payments'));
app.use('/api', require('./routes/reports'));
app.use('/api', require('./routes/dashboard'));

// Health check
app.get('/api/healthz', (_req, res) => res.json({ status: 'ok' }));

// Global error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`SmartPark CWSMS backend running on http://localhost:${PORT}`));
