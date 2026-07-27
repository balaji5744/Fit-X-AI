import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config/env.config.js';
import apiV1Routes from './routes/index.js';
import { notFoundHandler } from './middleware/notFound.middleware.js';
import { globalErrorHandler } from './middleware/errorHandler.middleware.js';

const app = express();

// Security Middlewares
app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin or any localhost/127.0.0.1 origin
    if (!origin || origin.startsWith('http://localhost') || origin.startsWith('http://127.0.0.1')) {
      callback(null, true);
    } else {
      callback(null, true);
    }
  },
  credentials: true
}));

// Logger Middleware
app.use(morgan(config.env === 'development' ? 'dev' : 'combined'));

// Body Parser Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API v1 Routes
app.use('/api/v1', apiV1Routes);

// Root Health Check Redirect
app.get('/', (req, res) => {
  res.redirect('/api/v1/health');
});

// Error Handling Middlewares
app.use(notFoundHandler);
app.use(globalErrorHandler);

// Start Server
const PORT = config.port;
app.listen(PORT, () => {
  console.log(`🚀 FitAI Pro Backend Server running on http://localhost:${PORT}`);
  console.log(`📡 API v1 Health Check: http://localhost:${PORT}/api/v1/health`);
});
