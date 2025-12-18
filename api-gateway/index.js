const express = require('express');
const path = require('path');

const textRoutes = require('./routes/text');
const audioRoutes = require('./routes/audio');
const languageRoutes = require('./routes/language');

const app = express();

// Enable CORS for frontend access
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json({ limit: '5mb' }));

// In-memory language preferences
app.locals.userLanguages = new Map();

// Routes
app.use('/', languageRoutes);
app.use('/', textRoutes);
app.use('/', audioRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API Gateway listening on port ${PORT}`);
});
