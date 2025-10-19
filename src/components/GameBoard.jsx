import React from 'react';
import './GameBoard.css';

const GameBoard = ({ board, onCellClick, disabled }) => {
  return (
    <div className="game-board">
      {board.map((cell, index) => (
        <button
          key={index}
          className={`cell ${cell} ${disabled ? 'disabled' : ''}`}
          onClick={() => !disabled && !cell && onCellClick(index)}
          disabled={disabled || !!cell}
        >
          {cell}
        </button>
      ))}
    </div>
  );
};

export default GameBoard;
