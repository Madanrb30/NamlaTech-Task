require('dotenv').config();
const app = require('./src/app');
const { ensureSchema } = require('./src/config/db');

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  try {
    await ensureSchema();
    app.listen(PORT, () => {
      console.log(`Namlatech Hotel API server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server or initialize PostgreSQL schema:', err.message);
    process.exit(1);
  }
}

start();
