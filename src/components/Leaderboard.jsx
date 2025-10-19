import React from 'react';
import './Leaderboard.css';

const Leaderboard = ({ players, currentPlayer }) => {
  return (
    <div className="leaderboard">
      <h3>🏆 Leaderboard</h3>
      <div className="leaderboard-list">
        {players.length === 0 ? (
          <div className="no-players">No players yet</div>
        ) : (
          players.map((player, index) => (
            <div
              key={player.id}
              className={`player-item ${currentPlayer?.id === player.id ? 'current-player' : ''}`}
            >
              <div className="rank">#{index + 1}</div>
              <div className="player-info">
                <div className="player-name">{player.name}</div>
                <div className="player-stats">
                  Rating: {player.rating} | W: {player.wins} L: {player.losses} D: {player.draws}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
