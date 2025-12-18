const express = require('express');
const path = require('path');

const textRoutes = require('./routes/text');
const audioRoutes = require('./routes/audio');
const languageRoutes = require('./routes/language');

const app = express();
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
