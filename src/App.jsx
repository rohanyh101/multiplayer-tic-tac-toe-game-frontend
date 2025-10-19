import React, { useState, useEffect } from 'react';
import { WebSocketService } from './websocket.js';
import GameBoard from './components/GameBoard.jsx';
import Leaderboard from './components/Leaderboard.jsx';
import {
  MSG_PLAYER_UPDATE,
  MSG_GAME_FOUND,
  MSG_GAME_UPDATE,
  MSG_ERROR,
  MSG_LEADERBOARD,
  STATUS_PLAYING,
  STATUS_FINISHED
} from './types.js';
import './App.css';

function App() {
  const [playerName, setPlayerName] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [wsService, setWsService] = useState(null);
  const [currentPlayer, setCurrentPlayer] = useState(null);
  const [gameState, setGameState] = useState(null);
  const [isInQueue, setIsInQueue] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const connect = async () => {
    if (!playerName.trim()) {
      setError('Please enter your name');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const ws = new WebSocketService(playerName.trim());
      await ws.connect();

      // Set up message handlers
      ws.onMessage(MSG_PLAYER_UPDATE, (data) => {
        console.log('Received player update:', data);
        setCurrentPlayer(data);
      });

      ws.onMessage(MSG_GAME_FOUND, (data) => {
        console.log('Game found!', data);
        setGameState(data);
        setIsInQueue(false);
      });

      ws.onMessage(MSG_GAME_UPDATE, (data) => {
        console.log('Game update:', data);
        setGameState(data);
      });

      ws.onMessage(MSG_ERROR, (data) => {
        console.log('Error received:', data);
        setError(data.error);
      });

      ws.onMessage(MSG_LEADERBOARD, (data) => {
        console.log('Leaderboard update:', data);
        setLeaderboard(data);
      });

      setWsService(ws);
      setIsConnected(true);
      
      // Request initial leaderboard
      setTimeout(() => ws.requestLeaderboard(), 500);
    } catch (err) {
      setError('Failed to connect to server. Make sure backend is running on localhost:8080');
      console.error('Connection error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const disconnect = () => {
    if (wsService) {
      wsService.disconnect();
      setWsService(null);
    }
    setIsConnected(false);
    setCurrentPlayer(null);
    setGameState(null);
    setIsInQueue(false);
    setLeaderboard([]);
  };

  const joinQueue = () => {
    if (wsService) {
      console.log('Joining queue...');
      wsService.joinQueue();
      setIsInQueue(true);
      setError('');
    }
  };

  const leaveQueue = () => {
    if (wsService) {
      wsService.leaveQueue();
      setIsInQueue(false);
    }
  };

  const makeMove = (position) => {
    if (gameState && wsService && gameState.isMyTurn) {
      wsService.makeMove(gameState.gameId, position);
    }
  };

  const startNewGame = () => {
    setGameState(null);
    joinQueue();
  };

  const getGameStatusMessage = () => {
    if (!gameState) return '';

    if (gameState.status === STATUS_PLAYING) {
      if (gameState.isMyTurn) {
        return "Your turn!";
      } else {
        return `${gameState.opponentName}'s turn`;
      }
    }

    if (gameState.status === STATUS_FINISHED) {
      if (gameState.winner === 'draw') {
        return "It's a draw!";
      } else if (gameState.winner === gameState.mySymbol) {
        return "You won! 🎉";
      } else {
        return "You lost! 😔";
      }
    }

    return '';
  };

  const clearError = () => {
    setError('');
  };

  // Update current player rating from leaderboard
  useEffect(() => {
    if (currentPlayer && leaderboard.length > 0) {
      const updatedPlayer = leaderboard.find(p => p.id === currentPlayer.id);
      if (updatedPlayer && updatedPlayer.rating !== currentPlayer.rating) {
        setCurrentPlayer(prev => ({ ...prev, rating: updatedPlayer.rating }));
      }
    }
  }, [leaderboard, currentPlayer]);

  useEffect(() => {
    return () => {
      if (wsService) {
        wsService.disconnect();
      }
    };
  }, [wsService]);

  if (!isConnected) {
    return (
      <div className="app">
        <div className="connection-screen">
          <h1>🎮 Multiplayer Tic-Tac-Toe</h1>
          <div className="connection-form">
            <input
              type="text"
              placeholder="Enter your name"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && connect()}
              disabled={isLoading}
            />
            <button 
              onClick={connect} 
              disabled={isLoading || !playerName.trim()}
              className="connect-btn"
            >
              {isLoading ? 'Connecting...' : 'Connect'}
            </button>
            {error && (
              <div className="error-message">
                {error}
                <button onClick={clearError} className="close-error">×</button>
              </div>
            )}
            {/* <div className="connection-info">
              <p>🔧 Make sure the Go backend is running on localhost:8080</p>
              <p>📱 Enter your name and click Connect to start playing!</p>
            </div> */}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🎮 Multiplayer Tic-Tac-Toe</h1>
        <div className="player-info">
          <div className="user-details">
            <span className="username">{currentPlayer?.name}</span>
            <span className="rating">Rating: {currentPlayer?.rating || 1000}</span>
          </div>
          <button onClick={disconnect} className="disconnect-btn">
            Disconnect
          </button>
        </div>
      </header>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={clearError} className="close-error">×</button>
        </div>
      )}

      <main className="app-main">
        <div className="game-container">
          <div className="game-section">
            {!gameState ? (
              <div className="game-lobby">
                <div className="lobby-content">
                  <h2>Ready to play?</h2>
                  {isInQueue ? (
                    <div className="queue-status">
                      <div className="loading-spinner"></div>
                      <p>Looking for an opponent...</p>
                      <button onClick={leaveQueue} className="leave-queue-btn">
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button onClick={joinQueue} className="join-queue-btn">
                      Find Game
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="game-area">
                <div className="game-info">
                  <div className="game-players">
                    <div className={`player ${gameState.mySymbol === 'X' ? 'active' : ''}`}>
                      You ({gameState.mySymbol})
                    </div>
                    <div className="vs">VS</div>
                    <div className={`player ${gameState.mySymbol === 'O' ? 'active' : ''}`}>
                      {gameState.opponentName} ({gameState.mySymbol === 'X' ? 'O' : 'X'})
                    </div>
                  </div>
                  <div className="game-status">
                    {getGameStatusMessage()}
                  </div>
                </div>

                <GameBoard
                  board={gameState.board}
                  onCellClick={makeMove}
                  disabled={!gameState.isMyTurn || gameState.status !== STATUS_PLAYING}
                />

                {gameState.status === STATUS_FINISHED && (
                  <div className="game-finished">
                    <button onClick={startNewGame} className="new-game-btn">
                      Play Again
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="leaderboard-section">
            <Leaderboard players={leaderboard} currentPlayer={currentPlayer} />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
