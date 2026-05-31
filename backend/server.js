import dotenv from 'dotenv';
import app from './src/app.js';
import connectDB from './src/config/db.js';

// Load Environment Variables
dotenv.config();

const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB().then(() => {
  // Start Listening once connection is established/attempted
  app.listen(PORT, () => {
    console.log(`[Server] Artisan Alley running in dev mode on http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('[Server Error] Database connection failed on startup:', err);
  // Start server anyway so that it doesn't crash, enabling better fallback feedback
  app.listen(PORT, () => {
    console.log(`[Server] Artisan Alley running (database connection failed) on http://localhost:${PORT}`);
  });
});
