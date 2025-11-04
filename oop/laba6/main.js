const fs = require('fs');
const path = require('path');

const LOG_FILE = path.join(__dirname, 'keyboard_log.txt');
const STATE_FILE = path.join(__dirname, 'keyboard_state.json');

// Утилита для логирования в консоль и файл
function log(text) {
    console.log(text);
    fs.appendFileSync(LOG_FILE, text + '\n', 'utf8');
}

// Очистим лог при старте
fs.writeFileSync(LOG_FILE, '', 'utf8');

class Command {
    execute() {}
    undo() {}
}

// Печать символа
class KeyCommand extends Command {
    constructor(key, output) {
        super();
        this.key = key;
        this.output = output; // массив символов
    }

    execute() {
        this.output.push(this.key);
        log(this.key);
    }

    undo() {
        const removed = this.output.pop();
        log(`undo`);
    }

    redo() {
        this.output.push(this.key);
        log(`redo`);
    }
}

// Увеличение громкости
class VolumeUpCommand extends Command {
    execute() {
        log('ctrl++ => volume increased +20%');
    }
    undo() {
        log('undo => volume decreased -20%');
    }
    redo() {
        log('redo => volume increased +20%');
    }
}

// Уменьшение громкости
class VolumeDownCommand extends Command {
    execute() {
        log('ctrl+- => volume decreased -20%');
    }
    undo() {
        log('undo => volume increased +20%');
    }
    redo() {
        log('redo => volume decreased -20%');
    }
}

// Запуск медиаплеера
class MediaPlayerCommand extends Command {
    execute() {
        log('ctrl+p => media player launched');
    }
    undo() {
        log('undo => media player closed');
    }
    redo() {
        log('redo => media player launched');
    }
}


class KeyboardStateSaver {
    static save(state) {
        fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
    }

    static load() {
        if (fs.existsSync(STATE_FILE)) {
            const data = fs.readFileSync(STATE_FILE, 'utf8');
            return JSON.parse(data);
        }
        return {};
    }
}


class Keyboard {
    constructor() {
        this.keyMap = KeyboardStateSaver.load(); // загрузка ассоциаций
        this.output = []; // текущий текст
        this.undoStack = [];
        this.redoStack = [];
    }

    bindKey(key, command) {
        this.keyMap[key] = command.constructor.name;
        KeyboardStateSaver.save(this.keyMap);
    }

    pressKey(key) {
        let cmdInstance;

        // Создаем объект команды
        switch (this.keyMap[key]) {
            case 'KeyCommand': cmdInstance = new KeyCommand(key, this.output); break;
            case 'VolumeUpCommand': cmdInstance = new VolumeUpCommand(); break;
            case 'VolumeDownCommand': cmdInstance = new VolumeDownCommand(); break;
            case 'MediaPlayerCommand': cmdInstance = new MediaPlayerCommand(); break;
            default:
                cmdInstance = new KeyCommand(key, this.output);
        }

        cmdInstance.execute();
        this.undoStack.push(cmdInstance);
        this.redoStack = []; // после нового действия redo очищаем
    }

    undo() {
        const cmd = this.undoStack.pop();
        if (cmd) {
            cmd.undo();
            this.redoStack.push(cmd);
        }
    }

    redo() {
        const cmd = this.redoStack.pop();
        if (cmd) {
            cmd.redo();
            this.undoStack.push(cmd);
        }
    }

    printOutput() {
        log(`Current output: ${this.output.join('')}`);
    }
}

function demo() {
    const kb = new Keyboard();

    // Настраиваем клавиши
    kb.bindKey('ctrl++', new VolumeUpCommand());
    kb.bindKey('ctrl+-', new VolumeDownCommand());
    kb.bindKey('ctrl+p', new MediaPlayerCommand());
    kb.bindKey('a', new KeyCommand('a', kb.output));
    kb.bindKey('b', new KeyCommand('b', kb.output));
    kb.bindKey('c', new KeyCommand('c', kb.output));
    kb.bindKey('d', new KeyCommand('d', kb.output));

    // Печать текста
    kb.pressKey('a');
    kb.pressKey('b');
    kb.pressKey('c');

    kb.undo();
    kb.undo();
    kb.redo();

    kb.pressKey('ctrl++');
    kb.pressKey('ctrl+-');
    kb.pressKey('ctrl+p');

    kb.pressKey('d');
    kb.undo();
    kb.undo();

    kb.printOutput();
}

demo();