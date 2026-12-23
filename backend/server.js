'use strict';

require('dotenv').config();
require('./database');
const app = require('./app');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await require('./database').hydrateFromMongo();
  } catch (err) {
    console.warn('⚠️ Hydration warning:', err.message);
  }

  app.listen(PORT, () => {
    console.log(`🚀 Belhekar ERP Backend Server running on http://localhost:${PORT}`);
    console.log('🍃 Connected & synced with MongoDB Atlas cluster.');
  });
}

startServer();
