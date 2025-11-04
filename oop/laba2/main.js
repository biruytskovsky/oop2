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

    constructor({color = Color.WHITE, position = [0, 0], symbol = '*'} = {}) {
        this.color = color;
        this.position = position;
        this.symbol = symbol;
    }


    static loadFont(filePath) {
        const data = fs.readFileSync(filePath, 'utf-8');
        Printer.font = JSON.parse(data);
    }

    
    static print(text, color = Color.WHITE, position = [0, 0], symbol = '*') {
        const [row, col] = position;
        const lines = ['','','','','']; 
        for (const char of text.toUpperCase()) {
            const charTemplate = Printer.font[char] || ['     ','     ','     ','     ','     '];
            for (let i = 0; i < 5; i++) {
                lines[i] += charTemplate[i].replace(/\*/g, symbol) + '  ';
            }
        }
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


function demo() {

    Printer.loadFont(path.join(__dirname, 'font.json'));

    
    Printer.print('AB', Color.CYAN, [1, 1], '#');

    const printer = new Printer({color: Color.GREEN, position: [10, 10], symbol: '@'});
    printer.with(async (p) => {
        p.print('A');
        p.print('B');
    });
}

demo();