const fs = require('fs');
const path = require('path');

const Color = {
    RESET: "\x1b[0m",
    RED: "\x1b[31m",
    GREEN: "\x1b[32m",
    YELLOW: "\x1b[33m",
    BLUE: "\x1b[34m",
    MAGENTA: "\x1b[35m",
    CYAN: "\x1b[36m",
    WHITE: "\x1b[37m"
};

class Printer {
    static font = {};

    constructor({ color = Color.WHITE, position = [0, 0], symbol = '*' } = {}) {
        this.color = color;
        this.position = position;
        this.symbol = symbol;
    }

    static loadFont(filePath) {
        const data = fs.readFileSync(filePath, 'utf-8');
        const font = JSON.parse(data);
        Printer.font = font;
        return font; // ✅ возвращаем загруженный шрифт
    }

    static print(text, color = Color.WHITE, position = [0, 0], symbol = '*', font = null) {
        const [row, col] = position;
        const activeFont = font || Printer.font;

        // Определяем максимальную высоту символов (у разных шрифтов может быть разная)
        const maxHeight = Math.max(...Object.values(activeFont).map(ch => ch.length));

        const lines = Array(maxHeight).fill('').map(() => '');

        for (const char of text.toUpperCase()) {
            const charTemplate = activeFont[char] || Array(maxHeight).fill(' '.repeat(5));
            for (let i = 0; i < maxHeight; i++) {
                const line = charTemplate[i] || ' '.repeat(charTemplate[0].length);
                lines[i] += line.replace(/\*/g, symbol) + '  ';
            }
        }

        // Выводим в консоль
        for (let i = 0; i < lines.length; i++) {
            process.stdout.write(`\x1b[${row + i};${col}H${color}${lines[i]}${Color.RESET}\n`);
        }
    }

    print(text) {
        Printer.print(text, this.color, this.position, this.symbol);
        this.position[0] += 6;
    }

    async with(callback) {
        try {
            await callback(this);
        } finally {
            process.stdout.write(Color.RESET);
        }
    }
}


// === Демонстрация работы ===
function demo() {
    // Загружаем два разных шрифта
    const font1 = Printer.loadFont(path.join(__dirname, 'font5.json'));
    const font2 = Printer.loadFont(path.join(__dirname, 'font7.json'));

    // Печатаем текст "ABC" с первым шрифтом
    Printer.print('DAVID', Color.CYAN, [2, 2], '#', font1);

    // Печатаем тот же текст с другим шрифтом, ниже
    Printer.print('BIRUYKOV', Color.GREEN, [12, 2], '@', font2);
}

demo();