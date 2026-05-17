import { Scene } from 'phaser';

type PanelBounds = {
    x: number;
    y: number;
    width: number;
    height: number;
};

const COLORS = {
    background: 0x090806,
    panel: 0x17120d,
    panelDark: 0x100c09,
    border: 0x5b4631,
    borderBright: 0x9a7448,
    text: '#eadcc2',
    mutedText: '#9f8d73',
    accent: '#d4a24c',
    danger: '#a64235'
};

export class GameScene extends Scene
{
    private readonly uiWidth = 1280;
    private readonly uiHeight = 720;
    private readonly gutter = 16;
    private readonly topBarHeight = 72;
    private readonly bottomPanelHeight = 132;

    constructor ()
    {
        super('GameScene');
    }

    create ()
    {
        this.cameras.main.setBackgroundColor(COLORS.background);
        this.drawBackground();
        this.drawTopBar();
        this.drawMainPanels();
        this.drawBottomLog();
    }

    private drawBackground ()
    {
        this.add.rectangle(0, 0, this.uiWidth, this.uiHeight, COLORS.background)
            .setOrigin(0);

        this.add.rectangle(0, 0, this.uiWidth, this.uiHeight, 0x1d1510, 0.55)
            .setOrigin(0);

        for (let y = 96; y < this.uiHeight; y += 48)
        {
            this.add.line(0, 0, 0, y, this.uiWidth, y, 0x241a13, 0.24)
                .setOrigin(0);
        }
    }

    private drawTopBar ()
    {
        const bounds = {
            x: this.gutter,
            y: this.gutter,
            width: this.uiWidth - this.gutter * 2,
            height: this.topBarHeight - this.gutter
        };

        this.drawPanel(bounds, COLORS.panelDark);
        this.add.text(bounds.x + 24, bounds.y + 15, 'Berserker Idle', this.headingStyle(30));
        this.add.text(bounds.x + bounds.width - 24, bounds.y + 19, 'Run 1', this.bodyStyle(22))
            .setOrigin(1, 0);
    }

    private drawMainPanels ()
    {
        const top = this.topBarHeight + this.gutter;
        const height = this.uiHeight - top - this.bottomPanelHeight - this.gutter;
        const leftWidth = 268;
        const rightWidth = 268;
        const centerWidth = this.uiWidth - leftWidth - rightWidth - this.gutter * 4;

        this.drawPlayerStats({
            x: this.gutter,
            y: top,
            width: leftWidth,
            height
        });

        this.drawCombatArea({
            x: this.gutter * 2 + leftWidth,
            y: top,
            width: centerWidth,
            height
        });

        this.drawActions({
            x: this.uiWidth - rightWidth - this.gutter,
            y: top,
            width: rightWidth,
            height
        });
    }

    private drawPlayerStats (bounds: PanelBounds)
    {
        this.drawPanel(bounds);
        this.addSectionTitle(bounds, 'Player Stats');

        const stats = [
            ['Level', '1'],
            ['Health', '100 / 100'],
            ['Rage', '0'],
            ['Power', '8'],
            ['Armor', '2'],
            ['Gold', '0']
        ];

        stats.forEach(([label, value], index) => {
            const y = bounds.y + 72 + index * 46;

            this.add.text(bounds.x + 20, y, label, this.bodyStyle(18, COLORS.mutedText));
            this.add.text(bounds.x + bounds.width - 20, y, value, this.bodyStyle(18))
                .setOrigin(1, 0);
            this.add.line(bounds.x + 20, y + 30, 0, 0, bounds.width - 40, 0, COLORS.border, 0.35)
                .setOrigin(0);
        });
    }

    private drawCombatArea (bounds: PanelBounds)
    {
        this.drawPanel(bounds);
        this.addSectionTitle(bounds, 'Combat Area');

        const arena = {
            x: bounds.x + 28,
            y: bounds.y + 82,
            width: bounds.width - 56,
            height: bounds.height - 122
        };

        this.drawPanel(arena, COLORS.panelDark, 0.85);
        this.add.text(arena.x + arena.width / 2, arena.y + 68, 'No enemy encountered', this.headingStyle(26))
            .setOrigin(0.5, 0);
        this.add.text(
            arena.x + arena.width / 2,
            arena.y + 122,
            'The hall is quiet. Combat systems will live here next.',
            this.bodyStyle(18, COLORS.mutedText)
        ).setOrigin(0.5, 0);

        this.add.rectangle(arena.x + arena.width / 2, arena.y + arena.height - 80, 220, 10, COLORS.danger, 0.55);
        this.add.text(arena.x + arena.width / 2, arena.y + arena.height - 112, 'Enemy Health', this.bodyStyle(16, COLORS.mutedText))
            .setOrigin(0.5, 0);
    }

    private drawActions (bounds: PanelBounds)
    {
        this.drawPanel(bounds);
        this.addSectionTitle(bounds, 'Actions');

        const actions = [
            'Attack',
            'Train',
            'Rest',
            'Enter Dungeon',
            'Spend Gold'
        ];

        actions.forEach((label, index) => {
            const buttonBounds = {
                x: bounds.x + 20,
                y: bounds.y + 76 + index * 58,
                width: bounds.width - 40,
                height: 42
            };

            this.drawPanel(buttonBounds, index === 0 ? 0x322215 : COLORS.panelDark, 0.95);
            this.add.text(buttonBounds.x + 18, buttonBounds.y + 10, label, this.bodyStyle(17))
                .setAlpha(index === 0 ? 1 : 0.72);
        });
    }

    private drawBottomLog ()
    {
        const bounds = {
            x: this.gutter,
            y: this.uiHeight - this.bottomPanelHeight,
            width: this.uiWidth - this.gutter * 2,
            height: this.bottomPanelHeight - this.gutter
        };

        this.drawPanel(bounds, COLORS.panelDark);
        this.addSectionTitle(bounds, 'Log');

        const messages = [
            'A new berserker sharpens their axe.',
            'Run 1 awaits.',
            'No actions have been taken yet.'
        ];

        messages.forEach((message, index) => {
            this.add.text(bounds.x + 24, bounds.y + 50 + index * 22, message, this.bodyStyle(16, COLORS.mutedText));
        });
    }

    private drawPanel (bounds: PanelBounds, fillColor = COLORS.panel, alpha = 1)
    {
        this.add.rectangle(bounds.x, bounds.y, bounds.width, bounds.height, fillColor, alpha)
            .setOrigin(0)
            .setStrokeStyle(2, COLORS.border);

        this.add.rectangle(bounds.x + 3, bounds.y + 3, bounds.width - 6, bounds.height - 6)
            .setOrigin(0)
            .setStrokeStyle(1, COLORS.borderBright, 0.35);
    }

    private addSectionTitle (bounds: PanelBounds, title: string)
    {
        this.add.text(bounds.x + 20, bounds.y + 18, title, this.headingStyle(20));
        this.add.line(bounds.x + 20, bounds.y + 52, 0, 0, bounds.width - 40, 0, COLORS.borderBright, 0.45)
            .setOrigin(0);
    }

    private headingStyle (fontSize: number)
    {
        return {
            fontFamily: 'Georgia, Times, serif',
            fontSize,
            color: COLORS.accent
        };
    }

    private bodyStyle (fontSize: number, color = COLORS.text)
    {
        return {
            fontFamily: 'Arial, Helvetica, sans-serif',
            fontSize,
            color
        };
    }
}
