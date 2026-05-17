import { Scene } from 'phaser';

export class Game extends Scene
{
    private devicePixelRatio = 1;
    private ore = 0;
    private orePerClick = 1;
    private betterDrillCost = 10;
    private readonly asteroidRadius = 120;
    private readonly betterDrillButtonWidth = 300;
    private readonly betterDrillButtonHeight = 72;
    private oreText!: Phaser.GameObjects.Text;
    private orePerClickText!: Phaser.GameObjects.Text;
    private asteroid!: Phaser.GameObjects.Arc;
    private instructionText!: Phaser.GameObjects.Text;
    private hitZone!: Phaser.GameObjects.Zone;
    private betterDrillButton!: Phaser.GameObjects.Rectangle;
    private betterDrillButtonText!: Phaser.GameObjects.Text;

    constructor ()
    {
        super('Game');
    }

    preload ()
    {
    }

    create ()
    {
        this.applySharpRendering();

        this.scale.on('resize', () => {
            this.applySharpRendering();
            this.layoutGameObjects();
        });

        this.oreText = this.add.text(24, 24, 'Ore: 0', {
            fontFamily: 'Arial',
            fontSize: 32,
            color: '#ffffff',
            resolution: this.devicePixelRatio
        });

        this.orePerClickText = this.add.text(24, 64, 'Ore per click: 1', {
            fontFamily: 'Arial',
            fontSize: 24,
            color: '#ffffff',
            resolution: this.devicePixelRatio
        });

        this.asteroid = this.add.circle(0, 0, this.asteroidRadius, 0x808080);
        this.asteroid.setStrokeStyle(6, 0x555555);

        this.instructionText = this.add.text(0, 0, 'Click asteroid to mine ore.', {
            fontFamily: 'Arial',
            fontSize: 28,
            color: '#ffffff',
            resolution: this.devicePixelRatio
        }).setOrigin(0.5);

        this.betterDrillButton = this.add.rectangle(0, 0, this.betterDrillButtonWidth, this.betterDrillButtonHeight, 0x1f8f4a);
        this.betterDrillButton.setStrokeStyle(4, 0xffffff, 0.9);

        this.betterDrillButtonText = this.add.text(0, 0, 'Better Drill\nCost: 10 ore', {
            fontFamily: 'Arial',
            fontSize: 24,
            color: '#ffffff',
            align: 'center',
            resolution: this.devicePixelRatio
        }).setOrigin(0.5);

        this.hitZone = this.add.zone(0, 0, this.scale.width * this.devicePixelRatio, this.scale.height * this.devicePixelRatio);
        this.hitZone.setInteractive();

        this.hitZone.on('pointermove', (pointer: Phaser.Input.Pointer) => {
            this.game.canvas.style.cursor = this.isPointerOverClickable(pointer) ? 'pointer' : 'default';
        });

        this.hitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
            if (this.isPointerOverAsteroid(pointer))
            {
                this.ore += this.orePerClick;
                this.updateOreUi();

                return;
            }

            if (this.isPointerOverBetterDrillButton(pointer) && this.ore >= this.betterDrillCost)
            {
                this.ore -= this.betterDrillCost;
                this.orePerClick += 1;
                this.betterDrillCost = Math.floor(this.betterDrillCost * 2.1);
                this.updateOreUi();
            }
        });

        this.layoutGameObjects();
        this.updateOreUi();
    }

    private applySharpRendering ()
    {
        const width = this.scale.width;
        const height = this.scale.height;
        const resolution = Math.max(1, Math.min(window.devicePixelRatio || 1, 3));
        const canvas = this.game.canvas;
        const pixelWidth = Math.round(width * resolution);
        const pixelHeight = Math.round(height * resolution);

        this.devicePixelRatio = resolution;

        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;

        this.game.renderer.resize(pixelWidth, pixelHeight);
        this.cameras.main.setViewport(0, 0, pixelWidth, pixelHeight);
        this.cameras.main.setZoom(resolution);
        this.cameras.main.setScroll(-width / 2, -height / 2);
        this.cameras.main.roundPixels = true;
    }

    private layoutGameObjects ()
    {
        const centerX = this.scale.width / 2;
        const centerY = this.scale.height / 2;

        this.asteroid.setPosition(centerX, centerY - 40);
        this.instructionText.setPosition(centerX, centerY + 160);
        this.betterDrillButton.setPosition(centerX, centerY + 240);
        this.betterDrillButtonText.setPosition(centerX, centerY + 240);
        this.hitZone.setPosition(centerX, centerY);
        this.hitZone.setSize(this.scale.width * this.devicePixelRatio, this.scale.height * this.devicePixelRatio);
    }

    private getLogicalPointerPosition (pointer: Phaser.Input.Pointer)
    {
        return [
            { x: pointer.x / this.devicePixelRatio, y: pointer.y / this.devicePixelRatio },
            { x: pointer.x, y: pointer.y }
        ];
    }

    private isPointerOverClickable (pointer: Phaser.Input.Pointer)
    {
        return this.isPointerOverAsteroid(pointer) || this.isPointerOverBetterDrillButton(pointer);
    }

    private isPointerOverAsteroid (pointer: Phaser.Input.Pointer)
    {
        return this.getLogicalPointerPosition(pointer).some((position) => {
            const distanceX = position.x - this.asteroid.x;
            const distanceY = position.y - this.asteroid.y;

            return distanceX * distanceX + distanceY * distanceY <= this.asteroidRadius * this.asteroidRadius;
        });
    }

    private isPointerOverBetterDrillButton (pointer: Phaser.Input.Pointer)
    {
        const halfWidth = this.betterDrillButtonWidth / 2;
        const halfHeight = this.betterDrillButtonHeight / 2;

        return this.getLogicalPointerPosition(pointer).some((position) => {
            return position.x >= this.betterDrillButton.x - halfWidth
                && position.x <= this.betterDrillButton.x + halfWidth
                && position.y >= this.betterDrillButton.y - halfHeight
                && position.y <= this.betterDrillButton.y + halfHeight;
        });
    }

    private updateOreUi ()
    {
        const canAffordBetterDrill = this.ore >= this.betterDrillCost;

        this.oreText.setText(`Ore: ${this.ore}`);
        this.orePerClickText.setText(`Ore per click: ${this.orePerClick}`);
        this.betterDrillButtonText.setText(`Better Drill\nCost: ${this.betterDrillCost} ore`);

        this.betterDrillButton.setFillStyle(canAffordBetterDrill ? 0x1f8f4a : 0x555555);
        this.betterDrillButton.setAlpha(canAffordBetterDrill ? 1 : 0.55);
        this.betterDrillButtonText.setAlpha(canAffordBetterDrill ? 1 : 0.65);
    }
}
