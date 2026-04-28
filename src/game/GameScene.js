import * as Phaser from 'phaser';

const map = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,2,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,2,1,1,1,2,1,2,1,1,1,2,1,1,2,1],
    [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,2,1,2,1,1,1,1,1,2,1,2,1,1,2,1],
    [1,2,2,2,2,1,2,2,2,1,2,2,2,1,2,2,2,2,1],
    [1,1,1,1,2,1,1,1,0,1,0,1,1,1,2,1,1,1,1],
    [0,0,0,1,2,1,0,0,0,0,0,0,0,1,2,1,0,0,0],
    [1,1,1,1,2,1,0,1,1,0,1,1,0,1,2,1,1,1,1],
    [0,0,0,0,2,0,0,1,0,0,0,1,0,0,2,0,0,0,0],
    [1,1,1,1,2,1,0,1,1,1,1,1,0,1,2,1,1,1,1],
    [0,0,0,1,2,1,0,0,0,0,0,0,0,1,2,1,0,0,0],
    [1,1,1,1,2,1,2,1,1,1,1,1,2,1,2,1,1,1,1],
    [1,2,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,2,1,1,1,2,1,2,1,1,1,2,1,1,2,1],
    [1,2,2,1,2,2,2,2,2,0,2,2,2,2,2,1,2,2,1],
    [1,1,2,1,2,1,2,1,1,1,1,1,2,1,2,1,2,1,1],
    [1,2,2,2,2,1,2,2,2,1,2,2,2,1,2,2,2,2,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

const TILE_SIZE = 32;

export default class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
        this.pacman = null;
        this.ghosts = [];
        this.dots = null;
        this.walls = null;
        this.cursors = null;
        this.score = 0;
        this.level = 1;
        this.lives = 3;
        this.setReactScore = null;
        this.setReactLevel = null;
        this.setReactLives = null;
        this.setGameOver = null;
        
        this.ghostCount = 1;
        this.dotsCount = 0;
        this.isLevelTransition = false;
        
        this.pacmanDirection = Phaser.Math.Vector2.RIGHT;
        this.nextDirection = Phaser.Math.Vector2.RIGHT;
        this.pacmanSpeed = 150;
        this.ghostSpeed = 100;
        
        this.ghostSpawnPoint = { x: 9 * TILE_SIZE + TILE_SIZE/2, y: 9 * TILE_SIZE + TILE_SIZE/2 };
        this.pacmanSpawnPoint = { x: 9 * TILE_SIZE + TILE_SIZE/2, y: 15 * TILE_SIZE + TILE_SIZE/2 };
    }

    init(data) {
        this.setReactScore = data.setScore;
        this.setReactLevel = data.setLevel;
        this.setReactLives = data.setLives;
        this.setGameOver = data.setGameOver;
    }

    preload() {
        // Draw graphics instead of loading images
        const graphics = this.make.graphics();
        
        // Pacman (Yellow circle)
        graphics.fillStyle(0xffff00);
        graphics.beginPath();
        graphics.arc(16, 16, 12, 0, Math.PI * 2);
        graphics.fillPath();
        graphics.generateTexture('pacman', 32, 32);
        graphics.clear();
        
        // Ghost (Red square with rounded top)
        graphics.fillStyle(0xff0000);
        graphics.fillRoundedRect(4, 4, 24, 24, 8);
        graphics.generateTexture('ghost', 32, 32);
        graphics.clear();

        // Extra Ghost colors
        graphics.fillStyle(0x00ffff);
        graphics.fillRoundedRect(4, 4, 24, 24, 8);
        graphics.generateTexture('ghost_cyan', 32, 32);
        graphics.clear();

        graphics.fillStyle(0xffb8ff);
        graphics.fillRoundedRect(4, 4, 24, 24, 8);
        graphics.generateTexture('ghost_pink', 32, 32);
        graphics.clear();

        graphics.fillStyle(0xffb852);
        graphics.fillRoundedRect(4, 4, 24, 24, 8);
        graphics.generateTexture('ghost_orange', 32, 32);
        graphics.clear();

        // Wall (Blue block)
        graphics.fillStyle(0x1919A6);
        graphics.fillRect(0, 0, 32, 32);
        graphics.lineStyle(2, 0x0000ff);
        graphics.strokeRect(0,0,32,32);
        graphics.generateTexture('wall', 32, 32);
        graphics.clear();

        // Dot (Small white circle)
        graphics.fillStyle(0xffffff);
        graphics.fillCircle(4, 4, 4);
        graphics.generateTexture('dot', 8, 8);
        graphics.clear();
    }

    create() {
        this.walls = this.physics.add.staticGroup();
        this.dots = this.physics.add.staticGroup();
        this.ghostsGroup = this.physics.add.group();
        this.dotsCount = 0;

        this.buildMap();

        this.pacman = this.physics.add.sprite(this.pacmanSpawnPoint.x, this.pacmanSpawnPoint.y, 'pacman');
        this.pacman.setCircle(12, 4, 4);
        
        // Spawneo de fantasmas según el nivel
        this.spawnGhosts(this.ghostCount);

        this.cursors = this.input.keyboard.createCursorKeys();

        this.physics.add.collider(this.pacman, this.walls);
        this.physics.add.collider(this.ghostsGroup, this.walls);
        
        this.physics.add.overlap(this.pacman, this.dots, this.eatDot, null, this);
        this.physics.add.overlap(this.pacman, this.ghostsGroup, this.hitGhost, null, this);
    }
    
    spawnGhosts(count) {
        const colors = ['ghost', 'ghost_cyan', 'ghost_pink', 'ghost_orange'];
        for (let i = 0; i < count; i++) {
            let color = colors[i % colors.length];
            let ghost = this.ghostsGroup.create(this.ghostSpawnPoint.x, this.ghostSpawnPoint.y, color);
            ghost.setCircle(12, 4, 4);
            ghost.direction = Phaser.Math.Vector2.LEFT;
            ghost.body.setVelocity(-this.ghostSpeed, 0);
            ghost.setBounce(1);
        }
    }

    buildMap() {
        this.dotsCount = 0;
        for (let y = 0; y < map.length; y++) {
            for (let x = 0; x < map[y].length; x++) {
                if (map[y][x] === 1) {
                    this.walls.create(x * TILE_SIZE + 16, y * TILE_SIZE + 16, 'wall');
                } else if (map[y][x] === 2) {
                    this.dots.create(x * TILE_SIZE + 16, y * TILE_SIZE + 16, 'dot');
                    this.dotsCount++;
                }
            }
        }
    }

    update() {
        if (this.isLevelTransition) return;

        this.handlePlayerMovement();
        this.handleGhostMovement();
        this.checkTunnel();
    }

    handlePlayerMovement() {
        let wantDirection = null;

        if (this.cursors.left.isDown) wantDirection = Phaser.Math.Vector2.LEFT;
        else if (this.cursors.right.isDown) wantDirection = Phaser.Math.Vector2.RIGHT;
        else if (this.cursors.up.isDown) wantDirection = Phaser.Math.Vector2.UP;
        else if (this.cursors.down.isDown) wantDirection = Phaser.Math.Vector2.DOWN;

        if (wantDirection) {
            this.nextDirection = wantDirection;
        }

        // Intenta cambiar de dirección si se puede
        if (this.nextDirection && !this.pacman.body.blocked[this.getDirectionKey(this.nextDirection)]) {
            // Verificar que esté alineado con la grilla o que sea un cambio de dirección opuesta (180 grados)
            let isOpposite = (this.pacmanDirection.x === -this.nextDirection.x && this.pacmanDirection.y === -this.nextDirection.y);
            
            let threshold = 5;
            let onGridX = (this.pacman.x - 16) % TILE_SIZE < threshold || (this.pacman.x - 16) % TILE_SIZE > TILE_SIZE - threshold;
            let onGridY = (this.pacman.y - 16) % TILE_SIZE < threshold || (this.pacman.y - 16) % TILE_SIZE > TILE_SIZE - threshold;

            if (isOpposite || (onGridX && onGridY)) {
                // Snapping to grid slightly
                if (this.nextDirection.x !== 0 && onGridY && !isOpposite) {
                    this.pacman.y = Math.round((this.pacman.y - 16) / TILE_SIZE) * TILE_SIZE + 16;
                } else if (this.nextDirection.y !== 0 && onGridX && !isOpposite) {
                    this.pacman.x = Math.round((this.pacman.x - 16) / TILE_SIZE) * TILE_SIZE + 16;
                }
                
                this.pacmanDirection = this.nextDirection;
            }
        }

        this.pacman.body.setVelocity(
            this.pacmanDirection.x * this.pacmanSpeed,
            this.pacmanDirection.y * this.pacmanSpeed
        );

        // Rotation
        if (this.pacmanDirection.x === 1) this.pacman.angle = 0;
        else if (this.pacmanDirection.x === -1) this.pacman.angle = 180;
        else if (this.pacmanDirection.y === 1) this.pacman.angle = 90;
        else if (this.pacmanDirection.y === -1) this.pacman.angle = -90;
    }

    getDirectionKey(dir) {
        if (dir === Phaser.Math.Vector2.LEFT) return 'left';
        if (dir === Phaser.Math.Vector2.RIGHT) return 'right';
        if (dir === Phaser.Math.Vector2.UP) return 'up';
        if (dir === Phaser.Math.Vector2.DOWN) return 'down';
        return 'none';
    }

    handleGhostMovement() {
        this.ghostsGroup.getChildren().forEach(ghost => {
            // IA muy básica: cambiar dirección al chocar
            if (ghost.body.blocked.up || ghost.body.blocked.down || ghost.body.blocked.left || ghost.body.blocked.right) {
                // Alinear al grid al chocar
                ghost.x = Math.round((ghost.x - 16) / TILE_SIZE) * TILE_SIZE + 16;
                ghost.y = Math.round((ghost.y - 16) / TILE_SIZE) * TILE_SIZE + 16;
                
                const possibleDirections = [
                    Phaser.Math.Vector2.UP,
                    Phaser.Math.Vector2.DOWN,
                    Phaser.Math.Vector2.LEFT,
                    Phaser.Math.Vector2.RIGHT
                ];
                
                // Remover la dirección opuesta para no rebotar de donde vino a menos que esté en un callejón sin salida
                const backwards = new Phaser.Math.Vector2(-ghost.direction.x, -ghost.direction.y);
                const safeDirections = possibleDirections.filter(d => d.x !== backwards.x || d.y !== backwards.y);
                
                const randomDir = Phaser.Utils.Array.GetRandom(safeDirections);
                ghost.direction = randomDir;
            }

            ghost.body.setVelocity(
                ghost.direction.x * this.ghostSpeed,
                ghost.direction.y * this.ghostSpeed
            );
        });
    }

    checkTunnel() {
        const mapWidth = map[0].length * TILE_SIZE;
        if (this.pacman.x < 0) this.pacman.x = mapWidth;
        if (this.pacman.x > mapWidth) this.pacman.x = 0;
    }

    eatDot(pacman, dot) {
        dot.disableBody(true, true);
        this.score += 10;
        this.setReactScore(this.score);
        this.dotsCount--;

        if (this.dotsCount === 0) {
            this.levelComplete();
        }
    }

    levelComplete() {
        this.isLevelTransition = true;
        this.physics.pause();
        this.pacman.setTint(0x00ff00);

        this.score += 1000;
        this.level += 1;
        this.ghostCount += 1;
        
        this.setReactScore(this.score);
        this.setReactLevel(this.level);

        this.time.delayedCall(2000, () => {
            this.isLevelTransition = false;
            this.pacman.clearTint();
            
            // Reposicionar
            this.pacman.setPosition(this.pacmanSpawnPoint.x, this.pacmanSpawnPoint.y);
            this.pacmanDirection = Phaser.Math.Vector2.RIGHT;
            this.nextDirection = Phaser.Math.Vector2.RIGHT;
            
            // Limpiar fantasmas y recrear
            this.ghostsGroup.clear(true, true);
            this.spawnGhosts(this.ghostCount);
            
            // Reactivar puntos
            this.dots.children.iterate((child) => {
                child.enableBody(true, child.x, child.y, true, true);
            });
            this.dotsCount = this.dots.children.entries.length;

            this.physics.resume();
        }, [], this);
    }

    hitGhost(pacman, ghost) {
        if (this.isLevelTransition) return;

        this.physics.pause();
        this.pacman.setTint(0xff0000);
        this.isLevelTransition = true;

        this.lives -= 1;
        this.setReactLives(this.lives);

        if (this.lives === 0) {
            this.time.delayedCall(1000, () => {
                if(this.setGameOver) this.setGameOver(true);
            });
        } else {
            this.time.delayedCall(1500, () => {
                this.isLevelTransition = false;
                this.pacman.clearTint();
                
                this.pacman.setPosition(this.pacmanSpawnPoint.x, this.pacmanSpawnPoint.y);
                this.pacmanDirection = Phaser.Math.Vector2.RIGHT;
                this.nextDirection = Phaser.Math.Vector2.RIGHT;

                this.ghostsGroup.getChildren().forEach(g => {
                    g.setPosition(this.ghostSpawnPoint.x, this.ghostSpawnPoint.y);
                    g.direction = Phaser.Math.Vector2.LEFT;
                });

                this.physics.resume();
            }, [], this);
        }
    }
}
