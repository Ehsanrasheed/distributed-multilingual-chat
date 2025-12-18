const express = require('express');
const router = express.Router();

router.post('/set-language', (req, res) => {
  const { user, language } = req.body || {};
  if (!user || !language) {
    return res.status(400).json({ error: 'user and language are required' });
  }

  req.app.locals.userLanguages.set(user, language);
  const response = { status: 'ok', user, language };
  const restRespBytes = Buffer.byteLength(JSON.stringify(response), 'utf8');
  console.log(`[REST] /set-language response size: ${restRespBytes} bytes`);
  return res.json(response);
});

module.exports = router;
