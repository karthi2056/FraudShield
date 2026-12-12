const fs = require('fs');
const path = require('path');
const winston = require('winston');

const logDirectory = path.join(__dirname, '..', 'logs');
fs.mkdirSync(logDirectory, { recursive: true });

const logger = winston.createLogger({
    level: 'info',
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
    ),
    transports: [
        new winston.transports.File({
            filename: path.join(logDirectory, 'audit.log')
        }),
        new winston.transports.Console({
            level: process.env.NODE_ENV === 'production' ? 'warn' : 'info',
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.timestamp(),
                winston.format.simple()
            )
        })
    ]
});

module.exports = logger;
