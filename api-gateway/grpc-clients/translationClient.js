const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const PROTO_PATH = path.resolve(__dirname, '../../translation-service/translation.proto');
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});
const proto = grpc.loadPackageDefinition(packageDefinition);

const client = new proto.TranslationService(
  'localhost:50051',
  grpc.credentials.createInsecure()
);

function translateText(text, target_language) {
  return new Promise((resolve, reject) => {
    client.TranslateText({ text, target_language }, (err, response) => {
      if (err) return reject(err);
      resolve(response);
    });
  });
}

module.exports = { translateText };
