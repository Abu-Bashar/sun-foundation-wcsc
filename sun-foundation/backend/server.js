const app = require('./app');
const env = require('./config/env');
const { checkDatabaseHealth } = require('./config/db');

const startServer = async () => {
  try {
    await checkDatabaseHealth();
    console.log('[DB] PostgreSQL connection verified.');
  } catch (err) {
    console.warn('[DB] Warning: PostgreSQL is not reachable yet:', err.message);
  }

  app.listen(env.port, () => {
    console.log(
      `[Server] Sun Foundation WCSC API running on http://localhost:${env.port} (${env.nodeEnv})`
    );
  });
};

startServer();
