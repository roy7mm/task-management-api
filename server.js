const app = require('./src/app');
const config = require('./src/config/env');
const initDb = require('./src/database/initDb');
const db = require('./src/database/connection');

let server = null;

async function startServer() {
  try {
    // Automatically initialize SQLite database and tables
    await initDb();
    console.log('Database tables and indexes verified successfully.');

    // Start listening on configured port
    server = app.listen(config.port, () => {
      console.log(`====================================================`);
      console.log(` Task Management REST API`);
      console.log(` Environment: ${config.nodeEnv}`);
      console.log(` Server URL : http://localhost:${config.port}`);
      console.log(` API Base   : http://localhost:${config.port}/api`);
      console.log(`====================================================`);
    });

    return server;
  } catch (error) {
    console.error('Fatal: Failed to initialize application:', error.message);
    process.exit(1);
  }
}

// Graceful shutdown handling
const handleGracefulShutdown = async (signal) => {
  console.log(`\nReceived ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      console.log('HTTP server closed.');
      try {
        await db.close();
        console.log('Database connection closed.');
      } catch (err) {
        console.error('Error closing database connection:', err.message);
      }
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

process.on('SIGINT', () => handleGracefulShutdown('SIGINT'));
process.on('SIGTERM', () => handleGracefulShutdown('SIGTERM'));

// Start server if run directly
if (require.main === module) {
  startServer();
}

module.exports = { startServer, app };
