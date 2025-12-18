# Distributed Multilingual Chat System (REST + gRPC)

Exam-ready implementation using Node.js, Express (REST), gRPC with Protocol Buffers for internal microservice communication.

Important constraints satisfied:
- Client communicates ONLY via REST + JSON
- API Gateway communicates with services via gRPC + Protobuf
- No socket programming, no third-party translation APIs, no real audio processing
- Dummy translation and dummy audio binary handling

## Project Structure

```
chat-system/
├── api-gateway/
│   ├── index.js
│   ├── routes/
│   │   ├── text.js
│   │   ├── audio.js
│   │   └── language.js
│   ├── grpc-clients/
│   │   ├── translationClient.js
│   │   └── audioClient.js
│   └── package.json
├── translation-service/
│   ├── server.js
│   ├── translation.proto
│   └── package.json
├── audio-service/
│   ├── server.js
│   ├── audio.proto
│   └── package.json
├── client/
│   └── client.js
├── frontend/           (NEW - React UI)
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── LanguageSelector.js
│   │   │   ├── ChatWindow.js
│   │   │   └── MessageItem.js
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
└── README.md
```

## Setup & Run

Open three terminals and start services, then the gateway:

```powershell
cd "chat-system/translation-service"
npm install
npm start

cd "../audio-service"
npm install
npm start

cd "../api-gateway"
npm install
npm start
```

### Option 1: Simple HTML Frontend (No Build Required) ⚡ RECOMMENDED

```powershell
cd "chat-system/frontend-simple"
start index.html
```

Or simply open `frontend-simple/index.html` in your browser. Works immediately without npm install!

### Option 2: React Frontend (Requires npm install)

```powershell
cd "chat-system/frontend"
npm install
npm start
```

The React UI will open at http://localhost:3000 (note: if port 3000 is occupied by the API Gateway, React will prompt you to use 3001).

### Option 2: CLI Client

```powershell
cd "chat-system/client"
npm install axios
node client.js set-language user2 fr
node client.js send-text user1 user2 hello
node client.js send-audio user1 user2 dummy
```

API Gateway runs on port 3000.
Translation Service runs on port 50051.
Audio Service runs on port 50052.
React Frontend runs on port 3000 or 3001.

## REST Endpoints (Postman-ready)

- POST http://localhost:3000/set-language
  Body:
  ```json
  {"user":"user2","language":"fr"}
  ```

- POST http://localhost:3000/send-text
  Body:
  ```json
  {"sender":"user1","receiver":"user2","message":"hello"}
  ```

- POST http://localhost:3000/send-audio
  Body:
  ```json
  {"sender":"user1","receiver":"user2","audio":"aGVsbG8="}
  ```
  Note: `audio` can be base64 or simple string; it is converted to binary buffer.

## Dummy Translation Mappings

- hello → ur = سلام
- hello → fr = bonjour
- hello → es = hola
- Fallback: original text

## Metrics & Logging

The API Gateway logs for each request:
- REST JSON request/response size (bytes)
- gRPC Protobuf request/response size (bytes)
- Response time (ms)

Sizes are measured as follows:
- REST: `Buffer.byteLength(JSON.stringify(payload), 'utf8')`
- gRPC: Encoded with Protobuf (`protobufjs`) using `.proto` message types

## Why gRPC vs REST (Comparison)

- REST is slower for audio:
  - JSON is text-based; binary audio must be base64 encoded, increasing payload size by ~33% and CPU overhead for encoding/decoding.
  - HTTP/1.1 adds extra headers and parsing overhead.

- gRPC is better for microservices:
  - Uses HTTP/2 with multiplexing and header compression.
  - Protobuf is compact and fast to serialize/deserialize; strict schema improves reliability.
  - Streaming is available (not used here per exam constraints), enabling efficient binary transfer.

- JSON vs Protobuf size difference:
  - Protobuf encodes binary efficiently and field tags compactly.
  - JSON includes field names and quotes; for audio bytes, base64 inflates size.
  - In our logs you will observe smaller gRPC payload sizes and faster response times, especially for audio.

## Notes

- No database used; preferences stored in-memory in the API Gateway.
- Client never calls gRPC directly.
- All heavy logic resides in gRPC services.

## React Frontend Features

The React frontend provides:
- **Language Selection**: Set language preferences for any user (user1-4) with target languages (ur, fr, es, en)
- **Chat Interface**: Send text and audio messages between users with real-time display
- **Metrics Display**: Each message shows:
  - REST JSON request size
  - gRPC request/response sizes
  - Response time in milliseconds
- **Visual Feedback**: Chat bubbles with sent/received styling, smooth animations, auto-scroll
- **Responsive Design**: Works on desktop and mobile devices

The frontend communicates exclusively via REST API with the API Gateway on http://localhost:3000.
