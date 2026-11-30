require('dotenv').config();
const express = require('express');
const path = require('path');
const { init } = require('./db/database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Initialise DB first, then start server
init().then(db => {
  // Pass db to routes
  app.use('/api', require('./routes/api')(db));
  app.use('/api/chat', require('./routes/chat')(db));
  app.use('/admin', require('./routes/admin')(db));

  // Serve main page
  app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  });

  app.get('/booking-confirmation', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'pages', 'confirmation.html'));
  });

  // 404
  app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  // Error handler
  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Internal server error' });
  });

  app.listen(PORT, () => {
    console.log(`\n✚ CarePlus Hospitals running at http://localhost:${PORT}`);
    console.log(`  Admin panel: http://localhost:${PORT}/admin`);
    console.log(`  Admin password: ${process.env.ADMIN_PASSWORD || 'careplus2024'}`);
    console.log(`  Gemini AI: ${process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here' ? '✅ Connected' : '⚠️  No key – using rule-based chatbot'}`);
    console.log(`  Press Ctrl+C to stop\n`);
  });
}).catch(err => {
  console.error('Failed to initialise database:', err);
  process.exit(1);
});
