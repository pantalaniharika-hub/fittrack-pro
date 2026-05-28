const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { sequelize } = require('./models');

// Initialize Express App
const app = express();
const server = http.createServer(app);

// Initialize Socket.io
const io = socketIo(server, {
  cors: {
    origin: '*', // Allow all client connections
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Store io reference in app context for use inside route handlers
app.set('io', io);

// Global Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Uploads locally (simulating cloud backup storage)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Log requests in development
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.originalUrl}`);
    next();
  });
}

// REST API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/members', require('./routes/members'));
app.use('/api/trainers', require('./routes/trainers'));
app.use('/api/plans', require('./routes/plans'));
app.use('/api/attendance', require('./routes/attendance'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/ai', require('./routes/ai'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/reports', require('./routes/reports'));

// Serve Frontend Static Assets in Production
if (process.env.NODE_ENV === 'production') {
  console.log('Production Environment active: Serving React build files.');
  app.use(express.static(path.join(__dirname, '..', 'frontend', 'dist')));
  
  app.get('*', (req, res) => {
    // If request is not an API call, serve React's index.html index
    if (!req.originalUrl.startsWith('/api')) {
      res.sendFile(path.resolve(__dirname, '..', 'frontend', 'dist', 'index.html'));
    }
  });
}

// Basic Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    status: 'healthy', 
    timestamp: new Date(), 
    database: sequelize.options.dialect 
  });
});

// Socket.io Connection Event Handlers
io.on('connection', (socket) => {
  console.log(`New Real-Time Client Connected: Socket ID [${socket.id}]`);
  
  socket.on('join_dashboard', () => {
    socket.join('dashboard_room');
    console.log(`Client [${socket.id}] joined dashboard broadcast channel.`);
  });

  socket.on('disconnect', () => {
    console.log(`Client Offline: Socket ID [${socket.id}]`);
  });
});

// Database Synchronization & Server Boot
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    console.log('Validating database schema migrations...');
    await sequelize.authenticate();
    console.log('Database authentications verified successfully.');

    // Sync database models (creates tables in SQLite if they don't exist, doesn't erase)
    await sequelize.sync({ force: false });
    console.log('Database synced and schema validation checks passed.');

    server.listen(PORT, () => {
      console.log(`====================================================`);
      console.log(`  FITTRACK PRO BACKEND IS RUNNING SUCCESSFULLY!`);
      console.log(`  Local Server Endpoint: http://localhost:${PORT}`);
      console.log(`  WebSocket Server: Active and listening`);
      console.log(`  Environment: ${process.env.NODE_ENV || 'production'}`);
      console.log(`====================================================`);
    });
  } catch (error) {
    console.error('CRITICAL: Server failed to launch due to database connection errors:', error);
    process.exit(1);
  }
};

startServer();
