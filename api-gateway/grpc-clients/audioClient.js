const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const PROTO_PATH = path.resolve(__dirname, '../../audio-service/audio.proto');
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});
const proto = grpc.loadPackageDefinition(packageDefinition);

const client = new proto.AudioService(
  'localhost:50052',
  grpc.credentials.createInsecure()
);

function processAudio(audioBuffer) {
  return new Promise((resolve, reject) => {
    client.ProcessAudio({ audio_data: audioBuffer }, (err, response) => {
      if (err) return reject(err);
      resolve(response);
    });
  });
}

module.exports = { processAudio };
