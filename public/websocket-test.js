// Simple WebSocket test to debug connection issues
class SimpleWebSocketTest {
  constructor() {
    this.ws = null;
  }

  connect(playerName) {
    console.log(`🔌 Attempting to connect as: ${playerName}`);
    
    const url = `ws://localhost:8080/ws?name=${encodeURIComponent(playerName)}`;
    console.log(`📡 WebSocket URL: ${url}`);
    
    this.ws = new WebSocket(url);

    this.ws.onopen = () => {
      console.log('✅ WebSocket connected successfully');
    };

    this.ws.onmessage = (event) => {
      console.log('📨 Received message:', event.data);
      try {
        const message = JSON.parse(event.data);
        console.log('📋 Parsed message:', message);
      } catch (error) {
        console.error('❌ Error parsing message:', error);
      }
    };

    this.ws.onclose = (event) => {
      console.log('🔌 WebSocket closed:', event.code, event.reason);
    };

    this.ws.onerror = (error) => {
      console.error('❌ WebSocket error:', error);
    };
  }

  joinQueue() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const message = { type: 'join_queue', data: {} };
      console.log('📤 Sending join_queue message:', message);
      this.ws.send(JSON.stringify(message));
    } else {
      console.error('❌ WebSocket not connected');
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
    }
  }
}

// Usage instructions (paste in browser console)
console.log('📋 WebSocket Test Instructions:');
console.log('1. Make sure backend is running: ./scripts/backend.sh');
console.log('2. Open browser console and run:');
console.log('   const test1 = new SimpleWebSocketTest();');
console.log('   test1.connect("Alice");');
console.log('   test1.joinQueue();');
console.log('');
console.log('3. In another tab, run:');
console.log('   const test2 = new SimpleWebSocketTest();');
console.log('   test2.connect("Bob");');
console.log('   test2.joinQueue();');
console.log('');
console.log('4. Check logs for matchmaking messages');

// Export for browser console use
window.SimpleWebSocketTest = SimpleWebSocketTest;
