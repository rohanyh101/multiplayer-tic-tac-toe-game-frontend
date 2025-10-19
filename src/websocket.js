import { MSG_JOIN_QUEUE, MSG_LEAVE_QUEUE, MSG_MAKE_MOVE, MSG_LEADERBOARD } from './types.js';

export class WebSocketService {
  constructor(playerName) {
    this.playerName = playerName;
    this.ws = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000;
    this.messageHandlers = {};
    
    // Use ws for development, wss for production
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    
    // For production, use environment variable or fallback to Railway URL
    // For development, use localhost
    let host;
    if (window.location.hostname === 'localhost') {
      host = 'localhost:8080';
    } else {
      // Production: Use Railway backend URL
      host = process.env.REACT_APP_BACKEND_URL || 'multiplayer-tic-tac-toe-game-backend-production.up.railway.app';
    }
    
    this.url = `${protocol}//${host}/ws?name=${encodeURIComponent(playerName)}`;
  }

  connect() {
    return new Promise((resolve, reject) => {
      try {
        console.log('🔌 Connecting to WebSocket:', this.url);
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          console.log('✅ WebSocket connected successfully');
          this.reconnectAttempts = 0;
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            console.log('📨 Raw WebSocket message:', event.data);
            const message = JSON.parse(event.data);
            console.log('📋 Parsed WebSocket message:', message);
            this.handleMessage(message);
          } catch (error) {
            console.error('❌ Error parsing WebSocket message:', error, event.data);
          }
        };

        this.ws.onclose = () => {
          console.log('WebSocket disconnected');
          this.attemptReconnect();
        };

        this.ws.onerror = (error) => {
          console.error('WebSocket error:', error);
          reject(error);
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      setTimeout(() => {
        console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
        this.connect().catch(console.error);
      }, this.reconnectDelay * this.reconnectAttempts);
    }
  }

  handleMessage(message) {
    const handler = this.messageHandlers[message.type];
    if (handler) {
      handler(message.data);
    }
  }

  onMessage(type, handler) {
    this.messageHandlers[type] = handler;
  }

  send(message) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      console.log('📤 Sending WebSocket message:', message);
      this.ws.send(JSON.stringify(message));
    } else {
      console.error('❌ WebSocket is not connected. ReadyState:', this.ws?.readyState);
    }
  }

  joinQueue() {
    this.send({ type: MSG_JOIN_QUEUE, data: {} });
  }

  leaveQueue() {
    this.send({ type: MSG_LEAVE_QUEUE, data: {} });
  }

  makeMove(gameId, position) {
    this.send({
      type: MSG_MAKE_MOVE,
      data: { gameId, position }
    });
  }

  requestLeaderboard() {
    this.send({ type: MSG_LEADERBOARD, data: {} });
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  isConnected() {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }
}
