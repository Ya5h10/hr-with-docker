import express, { Express } from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import candidateRoutes from './routes/candidate.routes';
import jobRoutes from './routes/job.routes';
import campaignRoutes from './routes/campaign.routes';
import interviewRoutes from './routes/interview.routes';
import creditRoutes from './routes/credit.routes';
import communicationRoutes from './routes/communication.routes';
import aiRoutes from './routes/ai.routes';
import scheduleRoutes from './routes/schedule.routes';
import aiCallRoutes from './routes/aiCall.routes';
import onboardingRoutes from './routes/onboarding.routes';
import aiCallSchedulingRoutes from './routes/aiCallScheduling.routes';
import { errorHandler } from './middleware/errorHandler';
import { initializeSocket } from './socket';

// Load environment variables
dotenv.config();

const app: Express = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 3000;

// Middleware
// CORS configuration - Allow frontend to make requests
const corsOptions = {
  origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // In development, allow all localhost origins
    if (process.env.NODE_ENV === 'development') {
      if (origin.startsWith('http://localhost') || origin.startsWith('http://127.0.0.1')) {
        return callback(null, true);
      }
    }
    
    // Check against allowed origins from env
    const allowedOrigins = process.env.CORS_ORIGIN?.split(',') || ['http://localhost:5173'];
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    
    // Reject other origins
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
  maxAge: 86400, // 24 hours
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));

// Additional CORS headers for preflight requests
app.options('*', cors(corsOptions));

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root route
app.get('/', (req, res) => {
  res.json({
    name: 'Scoutly Backend API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: '/health',
      auth: '/api/auth',
      candidates: '/api/candidates',
      jobs: '/api/jobs',
      campaigns: '/api/campaigns',
      interviews: '/api/interviews',
      credits: '/api/credits',
      communications: '/api/communications',
      ai: '/api/ai',
      schedule: '/api/schedule',
      aiCalls: '/api/ai-calls',
      onboarding: '/api/jobs/:jobId/onboarding',
      aiCallScheduling: '/api/ai-call/:token',
      webhooks: '/api/webhooks/vapi'
    }
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/candidates', candidateRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/credits', creditRoutes);
app.use('/api/communications', communicationRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/schedule', scheduleRoutes);
app.use('/api', aiCallRoutes);
app.use('/api', onboardingRoutes);
app.use('/api', aiCallSchedulingRoutes);

// Error handling middleware (must be last)
app.use(errorHandler);

// Initialize Socket.IO
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:5173'],
    credentials: true,
  },
});

// Initialize socket handlers
initializeSocket(io);

// Start server
httpServer.listen(PORT, () => {
  console.log(`🚀 Scoutly Backend running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
  console.log(`🌐 CORS enabled for: ${process.env.CORS_ORIGIN}`);
  console.log(`⚡ WebSocket server ready`);
});

export { app, io };
export default app;

