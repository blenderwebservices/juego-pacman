import React, { useEffect, useRef } from 'react';
import * as Phaser from 'phaser';
import GameScene from '../game/GameScene';

const PacmanGame = ({ setScore, setLevel, setLives, setGameOver }) => {
    const gameRef = useRef(null);

    useEffect(() => {
        const config = {
            type: Phaser.AUTO,
            width: 19 * 32,
            height: 19 * 32, // The map is 19x19
            parent: 'game-container',
            physics: {
                default: 'arcade',
                arcade: {
                    gravity: { y: 0 },
                    debug: false
                }
            },
            scene: [GameScene]
        };

        const game = new Phaser.Game(config);
        gameRef.current = game;

        // Passed React setters to the scene via registry or init data
        // Here we just pass it to the scene once it's created
        game.scene.start('GameScene', { setScore, setLevel, setLives, setGameOver });

        return () => {
            if (gameRef.current) {
                gameRef.current.destroy(true);
            }
        };
    }, [setScore, setLevel, setLives, setGameOver]);

    return <div id="game-container"></div>;
};

export default PacmanGame;
