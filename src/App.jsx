import React, { useState } from 'react';
import PacmanGame from './components/PacmanGame';
import './index.css';

function App() {
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(3);
  const [gameOver, setGameOver] = useState(false);

  return (
    <div>
      <div className="game-header">
        <h1>Pac-Man Clone</h1>
        <div className="game-stats">
          <span>Puntos: {score}</span>
          <span>Nivel: {level}</span>
          <span>Vidas: {lives}</span>
        </div>
      </div>
      
      {gameOver ? (
        <div style={{ textAlign: 'center', marginTop: '50px' }}>
          <h2 style={{ color: 'red', fontSize: '3rem' }}>GAME OVER</h2>
          <button 
            onClick={() => window.location.reload()}
            style={{ padding: '10px 20px', fontSize: '1.2rem', marginTop: '20px', cursor: 'pointer', backgroundColor: '#ffde00', color: '#111', border: 'none', borderRadius: '5px', fontWeight: 'bold' }}
          >
            Jugar de Nuevo
          </button>
        </div>
      ) : (
        <PacmanGame 
          setScore={setScore} 
          setLevel={setLevel} 
          setLives={setLives} 
          setGameOver={setGameOver} 
        />
      )}
    </div>
  );
}

export default App;
