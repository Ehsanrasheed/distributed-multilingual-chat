const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const PROTO_PATH = path.resolve(__dirname, 'translation.proto');
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});
const translationProto = grpc.loadPackageDefinition(packageDefinition);

const mappings = {
  ur: { hello: 'سلام' },
  fr: { hello: 'bonjour' },
  es: { hello: 'hola' },
};

function translateText(call, callback) {
  const { text, target_language } = call.request;
  const langMap = mappings[target_language] || {};
  const translated = langMap[text] || text;
  callback(null, { translated_text: translated });
}

function getServer() {
  const server = new grpc.Server();
  server.addService(translationProto.TranslationService.service, {
    TranslateText: translateText,
  });
  return server;
}

const server = getServer();
const PORT = 50051;
server.bindAsync(
  `0.0.0.0:${PORT}`,
  grpc.ServerCredentials.createInsecure(),
  (err, port) => {
    if (err) {
      console.error('Failed to bind translation service:', err);
      process.exit(1);
    }
    console.log(`Translation Service running on port ${port}`);
    server.start();
  }
);
