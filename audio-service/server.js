const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const PROTO_PATH = path.resolve(__dirname, 'audio.proto');
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});
const audioProto = grpc.loadPackageDefinition(packageDefinition);

function processAudio(call, callback) {
  // Accept binary Buffer and return dummy binary data
  const translated = Buffer.from('translated-audio');
  callback(null, { translated_audio: translated });
}

function getServer() {
  const server = new grpc.Server();
  server.addService(audioProto.AudioService.service, {
    ProcessAudio: processAudio,
  });
  return server;
}

const server = getServer();
const PORT = 50052;
server.bindAsync(
  `0.0.0.0:${PORT}`,
  grpc.ServerCredentials.createInsecure(),
  (err, port) => {
    if (err) {
      console.error('Failed to bind audio service:', err);
      process.exit(1);
    }
    console.log(`Audio Service running on port ${port}`);
    server.start();
  }
);
