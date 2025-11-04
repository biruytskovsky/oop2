/**
 * Интерфейс фильтра
 * @interface ILogFilter
 * @method match(text: string): boolean
 */

/**
 * Интерфейс обработчика
 * @interface ILogHandler
 * @method handle(text: string): void
 */

// Фильтр по простому тексту
class SimpleLogFilter {
    constructor(pattern) {
        this.pattern = pattern;
    }

    match(text) {
        return text.includes(this.pattern);
    }
}

// Фильтр по регулярному выражению
class ReLogFilter {
    constructor(pattern) {
        this.regex = new RegExp(pattern);
    }

    match(text) {
        return this.regex.test(text);
    }
}

const fs = require('fs');
const net = require('net');
const os = require('os');

// Консольный обработчик
class ConsoleHandler {
    handle(text) {
        console.log(text);
    }
}

// Файловый обработчик
class FileHandler {
    constructor(filename) {
        this.filename = filename;
    }

    handle(text) {
        fs.appendFileSync(this.filename, text + '\n', 'utf8');
    }
}

// Сокетный обработчик (TCP)
class SocketHandler {
    constructor(host, port) {
        this.host = host;
        this.port = port;
    }

    handle(text) {
        const client = net.createConnection({ host: this.host, port: this.port }, () => {
            client.write(text + '\n');
            client.end();
        });
    }
}

// Syslog-подобный обработчик (запись в системный лог через console.log для упрощения)
class SyslogHandler {
    handle(text) {
        const timestamp = new Date().toISOString();
        console.log(`[SYSLOG ${timestamp}] ${text}`);
    }
}

class Logger {
    constructor(filters = [], handlers = []) {
        this.filters = filters;
        this.handlers = handlers;
    }

    log(text) {
        // Проверяем все фильтры
        const passed = this.filters.every(filter => filter.match(text));
        if (passed) {
            this.handlers.forEach(handler => handler.handle(text));
        }
    }
}

function demo() {
    // Фильтры
    const filter1 = new SimpleLogFilter("ERROR");
    const filter2 = new ReLogFilter("^Critical");

    // Обработчики
    const consoleHandler = new ConsoleHandler();
    const fileHandler = new FileHandler("logs.txt");
    const syslogHandler = new SyslogHandler();

    // Создаем логгер с фильтрами и обработчиками
    const logger = new Logger([filter1, filter2], [consoleHandler, fileHandler, syslogHandler]);

    // Тестовые сообщения
    logger.log("ERROR: Critical failure in module");   // пройдет фильтры
    logger.log("INFO: Module started");               // не пройдет фильтры
    logger.log("ERROR: Minor issue");                 // не пройдет фильтры
    logger.log("Critical ERROR: System down");       // пройдет фильтры
}

demo();