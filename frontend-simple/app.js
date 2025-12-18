const API_BASE_URL = 'http://localhost:3000';
let messages = [];

// Set Language
async function setLanguage() {
    const user = document.getElementById('currentUser').value;
    const language = document.getElementById('targetLanguage').value;
    const statusEl = document.getElementById('languageStatus');
    
    try {
        const response = await fetch(`${API_BASE_URL}/set-language`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user, language })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            statusEl.textContent = `✓ Language set: ${language} for ${user}`;
            statusEl.className = 'status-message success';
        } else {
            statusEl.textContent = `✗ Error: ${data.error}`;
            statusEl.className = 'status-message error';
        }
        statusEl.style.display = 'block';
        
        setTimeout(() => {
            statusEl.style.display = 'none';
        }, 3000);
    } catch (error) {
        statusEl.textContent = `✗ Error: ${error.message}`;
        statusEl.className = 'status-message error';
        statusEl.style.display = 'block';
    }
}

// Send Text Message
async function sendText() {
    const sender = document.getElementById('sender').value;
    const receiver = document.getElementById('receiver').value;
    const message = document.getElementById('textMessage').value.trim();
    
    if (!message) {
        alert('Please enter a text message');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/send-text`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sender, receiver, message })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            addMessage({
                id: Date.now(),
                type: 'text',
                direction: 'sent',
                sender: data.sender,
                receiver: data.receiver,
                original_message: data.original_message,
                target_language: data.target_language,
                translated_text: data.translated_text,
                metrics: data.metrics,
                timestamp: new Date().toISOString()
            });
            document.getElementById('textMessage').value = '';
        } else {
            alert(`Error: ${data.error}`);
        }
    } catch (error) {
        alert(`Error sending text: ${error.message}`);
    }
}

// Send Audio Message
async function sendAudio() {
    const sender = document.getElementById('sender').value;
    const receiver = document.getElementById('receiver').value;
    const audio = document.getElementById('audioMessage').value.trim();
    
    if (!audio) {
        alert('Please enter audio data (Base64 string)');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/send-audio`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sender, receiver, audio })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            addMessage({
                id: Date.now(),
                type: 'audio',
                direction: 'sent',
                sender: data.sender,
                receiver: data.receiver,
                audio: audio,
                translated_audio_base64: data.translated_audio_base64,
                metrics: data.metrics,
                timestamp: new Date().toISOString()
            });
            document.getElementById('audioMessage').value = '';
        } else {
            alert(`Error: ${data.error}`);
        }
    } catch (error) {
        alert(`Error sending audio: ${error.message}`);
    }
}

// Add Message to UI
function addMessage(message) {
    messages.push(message);
    renderMessages();
}

// Render Messages
function renderMessages() {
    const container = document.getElementById('messagesContainer');
    
    if (messages.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>No messages yet. Start a conversation!</p>
                <p class="hint">💡 Set language preferences first, then send messages</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = messages.map(msg => {
        const isText = msg.type === 'text';
        
        return `
            <div class="message-item ${msg.direction}">
                <div class="message-bubble">
                    <div class="message-header">
                        <span class="sender">${msg.sender}</span>
                        <span class="arrow">→</span>
                        <span class="receiver">${msg.receiver}</span>
                        <span class="type-badge">${isText ? 'TEXT' : 'AUDIO'}</span>
                    </div>
                    
                    <div class="message-content">
                        ${isText ? `
                            <div class="message-text">
                                <strong>Original:</strong> ${msg.original_message}
                            </div>
                            ${msg.translated_text && msg.translated_text !== msg.original_message ? `
                                <div class="message-text translated">
                                    <strong>Translated (${msg.target_language}):</strong> ${msg.translated_text}
                                </div>
                            ` : ''}
                        ` : `
                            <div class="message-text">
                                <strong>Audio Data (Base64):</strong>
                                <code class="audio-data">${msg.audio.substring(0, 40)}...</code>
                            </div>
                            ${msg.translated_audio_base64 ? `
                                <div class="message-text translated">
                                    <strong>Translated Audio (Base64):</strong>
                                    <code class="audio-data">${msg.translated_audio_base64.substring(0, 40)}...</code>
                                </div>
                            ` : ''}
                        `}
                    </div>
                    
                    ${msg.metrics ? `
                        <div class="message-metrics">
                            <div class="metrics-title">📊 Performance Metrics</div>
                            <div class="metrics-grid">
                                <div class="metric-item">
                                    <span class="metric-label">REST Request:</span>
                                    <span class="metric-value">${msg.metrics.rest_json_request_bytes} bytes</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">gRPC Request:</span>
                                    <span class="metric-value">${msg.metrics.grpc_request_bytes} bytes</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">gRPC Response:</span>
                                    <span class="metric-value">${msg.metrics.grpc_response_bytes} bytes</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">Response Time:</span>
                                    <span class="metric-value highlight">${msg.metrics.response_time_ms} ms</span>
                                </div>
                            </div>
                        </div>
                    ` : ''}
                    
                    <div class="message-timestamp">
                        ${new Date(msg.timestamp).toLocaleTimeString()}
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    // Scroll to bottom
    container.scrollTop = container.scrollHeight;
}

// Handle Enter key press
function handleKeyPress(event, type) {
    if (event.key === 'Enter') {
        event.preventDefault();
        if (type === 'text') {
            sendText();
        } else {
            sendAudio();
        }
    }
}

// Initialize
renderMessages();
