const express = require('express');
const cors = require('cors');
const apiRoutes = require('./routes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Enable Cross-Origin Resource Sharing (CORS)
// Allows frontend from Vercel, Netlify, localhost, or any custom domain
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Parse incoming JSON request bodies
app.use(express.json());

// Parse incoming urlencoded payloads
app.use(express.urlencoded({ extended: true }));

// Root welcome route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to the Task Management REST API',
    data: {
      documentation: '/README.md',
      apiBaseUrl: '/api',
      endpoints: {
        health: 'GET /api/health',
        auth: {
          register: 'POST /api/auth/register',
          login: 'POST /api/auth/login'
        },
        tasks: {
          list: 'GET /api/tasks',
          getById: 'GET /api/tasks/:id',
          create: 'POST /api/tasks',
          update: 'PUT /api/tasks/:id',
          delete: 'DELETE /api/tasks/:id'
        }
      }
    }
  });
});

// Mount all API routes under /api
app.use('/api', apiRoutes);

// Handle 404 routes
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

module.exports = app;
