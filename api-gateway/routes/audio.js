const express = require('express');
const path = require('path');
const protobuf = require('protobufjs');
const { processAudio } = require('../grpc-clients/audioClient');

const router = express.Router();

// Load protobuf types for metrics
let AudioRequestType, AudioResponseType;
(async () => {
  const root = await protobuf.load(path.resolve(__dirname, '../../audio-service/audio.proto'));
  AudioRequestType = root.lookupType('AudioRequest');
  AudioResponseType = root.lookupType('AudioResponse');
})();

function parseAudioInput(audio) {
  if (Buffer.isBuffer(audio)) return audio;
  if (typeof audio === 'string') {
    // Try base64 first, fallback to utf8 bytes
    try {
      const b = Buffer.from(audio, 'base64');
      // Heuristic: if decoded base64 re-encodes to same, treat as base64
      if (b.length > 0 && Buffer.from(b.toString('base64'), 'base64').equals(b)) {
        return b;
      }
    } catch (_) {}
    return Buffer.from(audio, 'utf8');
  }
  return Buffer.from([]);
}

router.post('/send-audio', async (req, res) => {
  const { sender, receiver, audio } = req.body || {};
  if (!sender || !receiver || typeof audio === 'undefined') {
    return res.status(400).json({ error: 'sender, receiver and audio are required' });
  }

  const restReqBytes = Buffer.byteLength(JSON.stringify(req.body), 'utf8');
  console.log(`[REST] /send-audio request size: ${restReqBytes} bytes`);

  const audioBuffer = parseAudioInput(audio);
  const grpcReqPayload = { audio_data: audioBuffer };
  const grpcReqBytes = AudioRequestType ? AudioRequestType.encode(AudioRequestType.create(grpcReqPayload)).finish().length : audioBuffer.length;

  const start = Date.now();
  try {
    const response = await processAudio(audioBuffer);
    const duration = Date.now() - start;

    const grpcRespBytes = AudioResponseType ? AudioResponseType.encode(AudioResponseType.create(response)).finish().length : (response.translated_audio ? response.translated_audio.length : 0);

    const translatedAudioBase64 = (response.translated_audio || Buffer.from([])).toString('base64');
    const resBody = {
      sender,
      receiver,
      metrics: {
        rest_json_request_bytes: restReqBytes,
        grpc_request_bytes: grpcReqBytes,
        grpc_response_bytes: grpcRespBytes,
        response_time_ms: duration,
      },
      translated_audio_base64: translatedAudioBase64,
    };

    const restRespBytes = Buffer.byteLength(JSON.stringify(resBody), 'utf8');
    console.log(`[REST] /send-audio response size: ${restRespBytes} bytes`);
    console.log(`[gRPC] /send-audio req: ${grpcReqBytes} bytes, resp: ${grpcRespBytes} bytes, time: ${duration} ms`);

    return res.json(resBody);
  } catch (err) {
    console.error('Audio processing error:', err.message || err);
    return res.status(500).json({ error: 'audio_processing_failed' });
  }
});

module.exports = router;
