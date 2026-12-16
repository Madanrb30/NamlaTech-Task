const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { uploadsDir } = require('./middleware/upload');
const hotelRoutes = require('./routes/hotelRoutes');

const app = express();

app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve locally stored hotel images
app.use('/uploads', express.static(uploadsDir));

app.get('/', (_req, res) => {
  res.json({
    message: 'Namlatech Hotel API is running. Open http://localhost:5173 for the React frontend UI.',
    endpoints: {
      health: '/api/health',
      hotels: '/api/hotels',
    },
  });
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/hotels', hotelRoutes);

// 404 handler for unknown API routes
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Global error handler
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'Image file size must be 5 MB or less.' });
    }
    return res.status(400).json({ message: err.message });
  }

  const status = err.status || 500;
  console.error('Server Error:', err);
  return res.status(status).json({
    message: err.message || 'Internal server error',
  });
});

module.exports = app;
