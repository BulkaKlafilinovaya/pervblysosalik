import Phaser from 'phaser';

const TILE = 16;
const MAP_W = 40;
const MAP_H = 30;

export class Game extends Phaser.Scene {
    constructor() {
        super('Game');
    }

    create() {
        this.buildMap();
        this.spawnPlayer();
        this.setupCamera();
        this.setupInput();

        this.isMoving = false;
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

        // scatter flowers
        for (let i = 0; i < 35; i++) {
            const fx = Phaser.Math.Between(0, MAP_W - 1);
            const fy = Phaser.Math.Between(0, MAP_H - 1);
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

        // random trees inside
        for (let i = 0; i < 40; i++) {
            const tx = Phaser.Math.Between(2, MAP_W - 3);
            const ty = Phaser.Math.Between(2, MAP_H - 3);
            this.placeObstacle(tx, ty, 'tree');
        }

        // random rocks
        for (let i = 0; i < 20; i++) {
            const rx = Phaser.Math.Between(2, MAP_W - 3);
            const ry = Phaser.Math.Between(2, MAP_H - 3);
            this.placeObstacle(rx, ry, 'rock');
        }
    }

    placeObstacle(gx, gy, key) {
        this.obstacles.add(`${gx},${gy}`);
        this.add.image(gx * TILE, gy * TILE, key).setOrigin(0, 0).setDepth(gy);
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

    update() {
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
