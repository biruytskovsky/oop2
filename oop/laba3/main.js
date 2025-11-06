const fs = require('fs');
const net = require('net');
const os = require('os');




class SimpleLogFilter {
    constructor(pattern) {
        this.pattern = pattern;
    }

    match(text) {
        return text.includes(this.pattern);
    }
}


class ReLogFilter {
    constructor(pattern) {
        this.regex = new RegExp(pattern);
    }

    match(text) {
        return this.regex.test(text);
    }
}




class ConsoleHandler {
    handle(text) {
        console.log(text);
    }
}


class FileHandler {
    constructor(filename) {
        this.filename = filename;
    }

    handle(text) {
        fs.appendFileSync(this.filename, text + '\n', 'utf8');
    }
}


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
        const passed = this.filters.every(filter => filter.match(text));
        if (passed) {
            this.handlers.forEach(handler => handler.handle(text));
        }
    }
}



function startLogServer() {
    const server = net.createServer(socket => {
        socket.on('data', data => {
            console.log(`[SERVER ПРИНЯЛ]: ${data.toString().trim()}`);
        });
    });

    server.listen(9000, '127.0.0.1', () => {
        console.log("🔌 Сервер для логов запущен на 127.0.0.1:9000");
    });
}



function demo() {
    // Фильтры
    const filter1 = new SimpleLogFilter("ERROR");
    const filter2 = new ReLogFilter("^Critical");

    // Обработчики
    const consoleHandler = new ConsoleHandler();
    const fileHandler = new FileHandler("logs.txt");
    const syslogHandler = new SyslogHandler();
    const socketHandler = new SocketHandler('127.0.0.1', 9000); 

    
    const logger = new Logger([filter1, filter2], [
        consoleHandler,
        fileHandler,
        syslogHandler,
        socketHandler  
    ]);

    
    logger.log("ERROR: Critical failure in module");   
    logger.log("INFO: Module started");               
    logger.log("ERROR: Minor issue");                 
    logger.log("Critical ERROR: System down");        
}




startLogServer();


setTimeout(demo, 1000);