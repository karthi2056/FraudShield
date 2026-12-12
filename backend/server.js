require('dotenv').config();

const http = require('http');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const app = require('./app');
const clientOrigins = require('./config/clientOrigins');
const User = require('./models/User');
const ChatMessage = require('./models/ChatMessage');
const logger = require('./config/logger');
const { WORKSPACE_ROOM } = require('./services/workspaceActivity');

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: clientOrigins,
        credentials: true
    }
});

const readCookie = (cookieHeader, name) => {
    const cookie = cookieHeader
        .split(';')
        .map((part) => part.trim())
        .find((part) => part.startsWith(`${name}=`));

    return cookie ? decodeURIComponent(cookie.slice(name.length + 1)) : null;
};

io.use(async (socket, next) => {
    try {
        const token = readCookie(socket.handshake.headers.cookie || '', 'token');
        if (!token) {
            return next(new Error('Authentication required'));
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select('name role isActive');

        if (
            !user
            || user.isActive === false
            || !['admin', 'member', 'customer'].includes(user.role || 'customer')
        ) {
            return next(new Error('Authentication required'));
        }

        socket.data.user = {
            id: user._id.toString(),
            name: user.name,
            role: user.role || 'customer'
        };
        logger.info('workspace.socket.authenticated', {
            actorId: socket.data.user.id
        });
        return next();
    } catch (error) {
        return next(new Error('Authentication required'));
    }
});

io.on('connection', (socket) => {
    socket.join(WORKSPACE_ROOM);

    socket.on('workspace:message:send', async (payload, acknowledge) => {
        const reply = typeof acknowledge === 'function' ? acknowledge : () => {};
        const text = typeof payload?.text === 'string' ? payload.text.trim() : '';

        if (!text || text.length > 1000) {
            return reply({
                ok: false,
                error: 'Messages must contain between 1 and 1000 characters'
            });
        }

        try {
            const message = await ChatMessage.create({
                authorId: socket.data.user.id,
                authorName: socket.data.user.name,
                text
            });
            const serialized = message.toObject();

            logger.info('workspace.chat.message_created', {
                messageId: message._id.toString(),
                actorId: socket.data.user.id
            });
            io.to(WORKSPACE_ROOM).emit('workspace:message', serialized);
            return reply({ ok: true });
        } catch (error) {
            logger.error('workspace.chat.message_failed', {
                actorId: socket.data.user.id,
                error: error.message
            });
            return reply({
                ok: false,
                error: 'Unable to send message. Please try again.'
            });
        }
    });
});

app.set('io', io);

const startServer = async () => {
    await connectDB();

    server.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();