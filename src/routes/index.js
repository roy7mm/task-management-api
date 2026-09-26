const express = require('express');
const router = express.Router();
const authRoutes = require('./authRoutes');
const taskRoutes = require('./taskRoutes');

// API Health / Status endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Task Management REST API is healthy and operational',
    data: {
      timestamp: new Date().toISOString(),
      uptime: `${process.uptime().toFixed(2)}s`
    }
  });
});

// Authentication routes
router.use('/auth', authRoutes);

// Tasks routes
router.use('/tasks', taskRoutes);

module.exports = router;
