require('dotenv').config();
const http = require('http');
const app = require('./app');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

server.listen(PORT, () => {
  logger.info(`🚀 AfricaMarket API démarrée sur le port ${PORT}`);
  logger.info(`📦 Environnement : ${process.env.NODE_ENV}`);
  logger.info(`🌍 Health check : http://localhost:${PORT}/api/health`);
});

process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Rejection:', err.message);
  server.close(() => process.exit(1));
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err.message);
  process.exit(1);
});