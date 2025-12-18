const express = require('express');
const path = require('path');
const protobuf = require('protobufjs');
const { translateText } = require('../grpc-clients/translationClient');

const router = express.Router();

// Load protobuf types for metrics
let TextRequestType, TextResponseType;
(async () => {
  const root = await protobuf.load(path.resolve(__dirname, '../../translation-service/translation.proto'));
  TextRequestType = root.lookupType('TextRequest');
  TextResponseType = root.lookupType('TextResponse');
})();

router.post('/send-text', async (req, res) => {
  const { sender, receiver, message } = req.body || {};
  if (!sender || !receiver || typeof message !== 'string') {
    return res.status(400).json({ error: 'sender, receiver and message are required' });
  }

  const restReqBytes = Buffer.byteLength(JSON.stringify(req.body), 'utf8');
  console.log(`[REST] /send-text request size: ${restReqBytes} bytes`);

  const target_language = req.app.locals.userLanguages.get(receiver) || 'en';

  const grpcReqPayload = { text: message, target_language };
  const grpcReqBytes = TextRequestType ? TextRequestType.encode(TextRequestType.create(grpcReqPayload)).finish().length : 0;

  const start = Date.now();
  try {
    const response = await translateText(message, target_language);
    const duration = Date.now() - start;

    const grpcRespBytes = TextResponseType ? TextResponseType.encode(TextResponseType.create(response)).finish().length : 0;

    const resBody = {
      sender,
      receiver,
      original_message: message,
      target_language,
      translated_text: response.translated_text,
      metrics: {
        rest_json_request_bytes: restReqBytes,
        grpc_request_bytes: grpcReqBytes,
        grpc_response_bytes: grpcRespBytes,
        response_time_ms: duration,
      },
    };

    const restRespBytes = Buffer.byteLength(JSON.stringify(resBody), 'utf8');
    console.log(`[REST] /send-text response size: ${restRespBytes} bytes`);
    console.log(`[gRPC] /send-text req: ${grpcReqBytes} bytes, resp: ${grpcRespBytes} bytes, time: ${duration} ms`);

    return res.json(resBody);
  } catch (err) {
    console.error('Translation error:', err.message || err);
    return res.status(500).json({ error: 'translation_failed' });
  }
});

module.exports = router;
