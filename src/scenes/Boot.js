import Phaser from 'phaser';

const TILE = 16;

export class Boot extends Phaser.Scene {
    constructor() {
        super('Boot');
    }

    preload() {
        const { width, height } = this.scale;

        const barW = 300;
        const barH = 24;
        const x = (width - barW) / 2;
        const y = height / 2 - barH / 2;

        this.add.rectangle(width / 2, height / 2, barW + 4, barH + 4)
            .setStrokeStyle(2, 0xffffff);

        const fill = this.add.rectangle(x + 2, y + 2, 0, barH, 0x88c070)
            .setOrigin(0, 0);

        this.load.on('progress', (value) => {
            fill.width = barW * value;
        });
    }

    create() {
        this.generateTextures();
        this.scene.start('Game');
    }

    generateTextures() {
        this.generateGrassTiles();
        this.generateTreeTexture();
        this.generateRockTexture();
        this.generateFlowerTextures();
        this.generatePlayerTexture();
        this.generateEnemyTexture();
        this.generateFarmTextures();
    }

    generateGrassTiles() {
        const shades = [
            [0x5a8f3c, 0x4a7a30, 0x6b9e4a],
            [0x4e8235, 0x3d6d28, 0x5f9340],
            [0x68a848, 0x579a3a, 0x78b858],
        ];

        shades.forEach((palette, i) => {
            const g = this.make.graphics({ add: false });
            g.fillStyle(palette[0]);
            g.fillRect(0, 0, TILE, TILE);
            for (let k = 0; k < 8; k++) {
                g.fillStyle(Phaser.Utils.Array.GetRandom(palette));
                const px = Phaser.Math.Between(0, TILE - 2);
                const py = Phaser.Math.Between(0, TILE - 2);
                g.fillRect(px, py, 2, 2);
            }
            g.generateTexture(`grass${i}`, TILE, TILE);
            g.destroy();
        });
    }

    generateTreeTexture() {
        const g = this.make.graphics({ add: false });
        // trunk
        g.fillStyle(0x6b4226);
        g.fillRect(6, 10, 4, 6);
        // canopy
        g.fillStyle(0x2d6e2d);
        g.fillRect(2, 2, 12, 10);
        g.fillStyle(0x3a8a3a);
        g.fillRect(4, 0, 8, 10);
        g.fillStyle(0x228b22);
        g.fillRect(4, 3, 8, 6);
        g.generateTexture('tree', TILE, TILE);
        g.destroy();
    }

    generateRockTexture() {
        const g = this.make.graphics({ add: false });
        g.fillStyle(0x888888);
        g.fillRect(3, 5, 10, 8);
        g.fillStyle(0x999999);
        g.fillRect(4, 4, 8, 8);
        g.fillStyle(0xaaaaaa);
        g.fillRect(5, 5, 4, 3);
        g.generateTexture('rock', TILE, TILE);
        g.destroy();
    }

    generateFlowerTextures() {
        const colors = [0xe74c3c, 0xf1c40f, 0x9b59b6, 0xe67e22];
        colors.forEach((color, i) => {
            const g = this.make.graphics({ add: false });
            g.fillStyle(0x5a8f3c);
            g.fillRect(0, 0, TILE, TILE);
            // stem
            g.fillStyle(0x2ecc71);
            g.fillRect(7, 8, 2, 6);
            // petals
            g.fillStyle(color);
            g.fillRect(6, 4, 4, 4);
            g.fillStyle(0xffffff);
            g.fillRect(7, 5, 2, 2);
            g.generateTexture(`flower${i}`, TILE, TILE);
            g.destroy();
        });
    }

    generatePlayerTexture() {
        const dirs = ['down', 'up', 'left', 'right'];
        dirs.forEach((dir) => {
            const g = this.make.graphics({ add: false });

            // body
            g.fillStyle(0x3498db);
            g.fillRect(4, 6, 8, 8);

            // head
            g.fillStyle(0xf5cba7);
            g.fillRect(5, 1, 6, 6);

            // hair
            g.fillStyle(0x6b3a2a);
            g.fillRect(5, 0, 6, 3);

            // eyes
            if (dir === 'down') {
                g.fillStyle(0x222222);
                g.fillRect(6, 3, 2, 2);
                g.fillRect(9, 3, 2, 2);
            } else if (dir === 'left') {
                g.fillStyle(0x222222);
                g.fillRect(5, 3, 2, 2);
            } else if (dir === 'right') {
                g.fillStyle(0x222222);
                g.fillRect(10, 3, 2, 2);
            }

            // boots
            g.fillStyle(0x5d4037);
            g.fillRect(4, 13, 3, 2);
            g.fillRect(9, 13, 3, 2);

            g.generateTexture(`player_${dir}`, TILE, TILE);
            g.destroy();
        });
    }

    generateEnemyTexture() {
        const g = this.make.graphics({ add: false });

        // body
        g.fillStyle(0xc0392b);
        g.fillRect(4, 6, 8, 8);

        // head
        g.fillStyle(0xe6b0aa);
        g.fillRect(5, 1, 6, 6);

        // eyes
        g.fillStyle(0x222222);
        g.fillRect(6, 3, 2, 2);
        g.fillRect(9, 3, 2, 2);

        // feet
        g.fillStyle(0x4a235a);
        g.fillRect(4, 13, 3, 2);
        g.fillRect(9, 13, 3, 2);

        g.generateTexture('enemy', TILE, TILE);
        g.destroy();
    }

    generateFarmTextures() {
        // base soil
        const soil = this.make.graphics({ add: false });
        soil.fillStyle(0x8e5b3a);
        soil.fillRect(0, 0, TILE, TILE);
        soil.fillStyle(0x7b4a2d);
        for (let i = 0; i < 6; i++) {
            const px = Phaser.Math.Between(0, TILE - 3);
            const py = Phaser.Math.Between(0, TILE - 3);
            soil.fillRect(px, py, 3, 2);
        }
        soil.generateTexture('farm_soil', TILE, TILE);
        soil.destroy();

        // tilled soil with rows
        const tilled = this.make.graphics({ add: false });
        tilled.fillStyle(0x8e5b3a);
        tilled.fillRect(0, 0, TILE, TILE);
        tilled.fillStyle(0x5d3b24);
        for (let y = 2; y < TILE; y += 4) {
            tilled.fillRect(0, y, TILE, 2);
        }
        tilled.generateTexture('farm_tilled', TILE, TILE);
        tilled.destroy();

        // simple crop on a soil base
        const crop = this.make.graphics({ add: false });
        crop.fillStyle(0x8e5b3a);
        crop.fillRect(0, 0, TILE, TILE);
        crop.fillStyle(0x2e7d32);
        crop.fillRect(5, 4, 6, 7);
        crop.fillStyle(0x66bb6a);
        crop.fillRect(6, 3, 4, 3);
        crop.fillStyle(0xffeb3b);
        crop.fillRect(7, 6, 2, 2);
        crop.generateTexture('farm_crop', TILE, TILE);
        crop.destroy();
    }
}
