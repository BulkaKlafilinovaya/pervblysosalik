import Phaser from 'phaser';

const TILE = 16;
const MAP_W = 40;
const MAP_H = 30;

// simple rectangular farm area on the map
const FARM_X = 5;
const FARM_Y = 6;
const FARM_W = 10;
const FARM_H = 6;

export class Game extends Phaser.Scene {
    constructor() {
        super('Game');
    }

    create() {
        this.buildMap();
        this.spawnPlayer();
        this.spawnEnemies();
        this.setupCamera();
        this.setupInput();

        this.isMoving = false;
        this.enemies = this.enemies || [];
        this.enemyMoveTimer = 0;
    }

    /* ------------------------------------------------------------------ */
    /*  Map                                                                */
    /* ------------------------------------------------------------------ */

    buildMap() {
        this.obstacles = new Set();

        for (let y = 0; y < MAP_H; y++) {
            for (let x = 0; x < MAP_W; x++) {
                const tx = `grass${Phaser.Math.Between(0, 2)}`;
                this.add.image(x * TILE, y * TILE, tx).setOrigin(0, 0);
            }
        }

        // scatter flowers (avoid farm area so it stays clean)
        for (let i = 0; i < 35; i++) {
            const fx = Phaser.Math.Between(0, MAP_W - 1);
            const fy = Phaser.Math.Between(0, MAP_H - 1);
            if (this.isInFarm(fx, fy)) continue;
            const fi = Phaser.Math.Between(0, 3);
            this.add.image(fx * TILE, fy * TILE, `flower${fi}`).setOrigin(0, 0);
        }

        // border trees
        for (let x = 0; x < MAP_W; x++) {
            this.placeObstacle(x, 0, 'tree');
            this.placeObstacle(x, MAP_H - 1, 'tree');
        }
        for (let y = 1; y < MAP_H - 1; y++) {
            this.placeObstacle(0, y, 'tree');
            this.placeObstacle(MAP_W - 1, y, 'tree');
        }

        // random trees inside (avoid farm area)
        for (let i = 0; i < 40; i++) {
            const tx = Phaser.Math.Between(2, MAP_W - 3);
            const ty = Phaser.Math.Between(2, MAP_H - 3);
            if (this.isInFarm(tx, ty)) continue;
            this.placeObstacle(tx, ty, 'tree');
        }

        // random rocks (avoid farm area)
        for (let i = 0; i < 20; i++) {
            const rx = Phaser.Math.Between(2, MAP_W - 3);
            const ry = Phaser.Math.Between(2, MAP_H - 3);
            if (this.isInFarm(rx, ry)) continue;
            this.placeObstacle(rx, ry, 'rock');
        }

        this.buildFarmArea();
    }

    placeObstacle(gx, gy, key) {
        this.obstacles.add(`${gx},${gy}`);
        this.add.image(gx * TILE, gy * TILE, key).setOrigin(0, 0).setDepth(gy);
    }

    isInFarm(gx, gy) {
        return (
            gx >= FARM_X &&
            gx < FARM_X + FARM_W &&
            gy >= FARM_Y &&
            gy < FARM_Y + FARM_H
        );
    }

    buildFarmArea() {
        for (let y = FARM_Y; y < FARM_Y + FARM_H; y++) {
            for (let x = FARM_X; x < FARM_X + FARM_W; x++) {
                // base soil
                const baseKey = Math.random() < 0.4 ? 'farm_tilled' : 'farm_soil';
                this.add.image(x * TILE, y * TILE, baseKey).setOrigin(0, 0);

                // crops on some tilled tiles
                if (baseKey === 'farm_tilled' && Math.random() < 0.6) {
                    this.add
                        .image(x * TILE, y * TILE, 'farm_crop')
                        .setOrigin(0, 0)
                        .setDepth(y + 0.1);
                }
            }
        }
    }

    /* ------------------------------------------------------------------ */
    /*  Player                                                             */
    /* ------------------------------------------------------------------ */

    spawnPlayer() {
        let px, py;
        do {
            px = Phaser.Math.Between(3, MAP_W - 4);
            py = Phaser.Math.Between(3, MAP_H - 4);
        } while (this.obstacles.has(`${px},${py}`));

        this.gridX = px;
        this.gridY = py;
        this.facing = 'down';

        this.player = this.add.image(px * TILE, py * TILE, 'player_down')
            .setOrigin(0, 0)
            .setDepth(py + 0.5);
    }

    /* ------------------------------------------------------------------ */
    /*  Enemies                                                           */
    /* ------------------------------------------------------------------ */

    spawnEnemies(count = 6) {
        this.enemies = [];

        for (let i = 0; i < count; i++) {
            let ex, ey;
            let safety = 0;
            do {
                ex = Phaser.Math.Between(3, MAP_W - 4);
                ey = Phaser.Math.Between(3, MAP_H - 4);
                safety++;
            } while (
                safety < 100 &&
                (this.obstacles.has(`${ex},${ey}`) ||
                    (ex === this.gridX && ey === this.gridY) ||
                    this.isEnemyAt(ex, ey))
            );

            if (safety >= 100) {
                break;
            }

            const sprite = this.add.image(ex * TILE, ey * TILE, 'enemy')
                .setOrigin(0, 0)
                .setDepth(ey + 0.25);

            this.enemies.push({ gridX: ex, gridY: ey, sprite });
        }
    }

    isEnemyAt(gx, gy) {
        if (!this.enemies) return false;
        return this.enemies.some((e) => e.gridX === gx && e.gridY === gy);
    }

    moveEnemies(delta) {
        if (!this.enemies || this.enemies.length === 0) return;

        this.enemyMoveTimer += delta;
        if (this.enemyMoveTimer < 400) return;
        this.enemyMoveTimer = 0;

        const dirs = [
            { dx: 0, dy: 0 },
            { dx: 1, dy: 0 },
            { dx: -1, dy: 0 },
            { dx: 0, dy: 1 },
            { dx: 0, dy: -1 },
        ];

        this.enemies.forEach((enemy) => {
            const choice = Phaser.Utils.Array.GetRandom(dirs);
            const nx = enemy.gridX + choice.dx;
            const ny = enemy.gridY + choice.dy;

            if (choice.dx === 0 && choice.dy === 0) {
                return;
            }

            if (nx < 0 || nx >= MAP_W || ny < 0 || ny >= MAP_H) return;
            if (this.obstacles.has(`${nx},${ny}`)) return;
            if (this.isEnemyAt(nx, ny)) return;

            // check collision with player
            if (nx === this.gridX && ny === this.gridY) {
                this.handlePlayerHit();
                return;
            }

            enemy.gridX = nx;
            enemy.gridY = ny;
            enemy.sprite.x = nx * TILE;
            enemy.sprite.y = ny * TILE;
            enemy.sprite.setDepth(ny + 0.25);
        });
    }

    handlePlayerHit() {
        this.scene.restart();
    }

    /* ------------------------------------------------------------------ */
    /*  Camera                                                             */
    /* ------------------------------------------------------------------ */

    setupCamera() {
        const mapPxW = MAP_W * TILE;
        const mapPxH = MAP_H * TILE;
        const { width, height } = this.scale;

        const zoom = Math.max(width / mapPxW, height / mapPxH);

        const cam = this.cameras.main;
        cam.setZoom(zoom);
        cam.setBounds(0, 0, mapPxW, mapPxH);
        cam.startFollow(this.player, true, 0.1, 0.1);
    }

    /* ------------------------------------------------------------------ */
    /*  Input                                                              */
    /* ------------------------------------------------------------------ */

    setupInput() {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,
        });
    }

    /* ------------------------------------------------------------------ */
    /*  Update                                                             */
    /* ------------------------------------------------------------------ */

    update(time, delta) {
        this.moveEnemies(delta);

        if (this.isMoving) return;

        let dx = 0;
        let dy = 0;
        let dir = this.facing;

        if (this.cursors.left.isDown || this.wasd.left.isDown) { dx = -1; dir = 'left'; }
        else if (this.cursors.right.isDown || this.wasd.right.isDown) { dx = 1; dir = 'right'; }
        else if (this.cursors.up.isDown || this.wasd.up.isDown) { dy = -1; dir = 'up'; }
        else if (this.cursors.down.isDown || this.wasd.down.isDown) { dy = 1; dir = 'down'; }

        if (dx === 0 && dy === 0) return;

        this.facing = dir;
        this.player.setTexture(`player_${dir}`);

        const nx = this.gridX + dx;
        const ny = this.gridY + dy;

        if (nx < 0 || nx >= MAP_W || ny < 0 || ny >= MAP_H) return;
        if (this.obstacles.has(`${nx},${ny}`)) return;
        if (this.isEnemyAt(nx, ny)) {
            this.handlePlayerHit();
            return;
        }

        this.gridX = nx;
        this.gridY = ny;
        this.isMoving = true;

        this.tweens.add({
            targets: this.player,
            x: nx * TILE,
            y: ny * TILE,
            duration: 120,
            onUpdate: () => {
                this.player.setDepth(this.gridY + 0.5);
            },
            onComplete: () => {
                this.isMoving = false;
            },
        });
    }
}
