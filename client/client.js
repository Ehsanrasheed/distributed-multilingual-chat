const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function setLanguage(user, language) {
  const res = await axios.post(`${BASE_URL}/set-language`, { user, language });
  console.log('Set language:', res.data);
}

async function sendText(sender, receiver, message) {
  const res = await axios.post(`${BASE_URL}/send-text`, { sender, receiver, message });
  console.log('Text response:', res.data);
}

async function sendAudio(sender, receiver, audio) {
  // audio can be a simple string or base64
  const res = await axios.post(`${BASE_URL}/send-audio`, { sender, receiver, audio });
  console.log('Audio response:', res.data);
}

async function main() {
  const [cmd, ...args] = process.argv.slice(2);
  try {
    switch (cmd) {
      case 'set-language': {
        const [user, language] = args;
        if (!user || !language) throw new Error('Usage: set-language <user> <language>');
        await setLanguage(user, language);
        break;
      }
      case 'send-text': {
        const [sender, receiver, ...msgParts] = args;
        const message = msgParts.join(' ');
        if (!sender || !receiver || !message) throw new Error('Usage: send-text <sender> <receiver> <message>');
        await sendText(sender, receiver, message);
        break;
      }
      case 'send-audio': {
        const [sender, receiver, audio] = args;
        if (!sender || !receiver || typeof audio === 'undefined') throw new Error('Usage: send-audio <sender> <receiver> <audio(base64 or string)>');
        await sendAudio(sender, receiver, audio);
        break;
      }
      default:
        console.log('Commands:');
        console.log('  set-language <user> <language>');
        console.log('  send-text <sender> <receiver> <message>');
        console.log('  send-audio <sender> <receiver> <audio>');
    }
  } catch (err) {
    console.error('Client error:', err.message);
  }
}

main();
