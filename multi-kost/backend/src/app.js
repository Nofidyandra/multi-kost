// Entry point aplikasi Express.js Multi-Kost Backend
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Import semua route
import authRoutes from './routes/auth.js';
import kostRoutes from './routes/kost.js';
import roomRoutes from './routes/rooms.js';
import residentRoutes from './routes/residents.js';
import billRoutes from './routes/bills.js';
import paymentRoutes from './routes/payments.js';
import facilityRoutes from './routes/facilities.js';
import complaintRoutes from './routes/complaints.js';
import reportRoutes from './routes/reports.js';
import portalRoutes from './routes/portal.js';

// Import global error handler
import errorHandler from './middleware/errorHandler.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// =====================================================
// Konfigurasi CORS
// =====================================================
const corsOptions = {
  origin: [
    'http://localhost:5173', // Vite dev server (default)
    'http://localhost:3000', // React dev server (CRA)
    'http://localhost:4173', // Vite preview
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));

// =====================================================
// Middleware global
// =====================================================
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Log request di development
if (process.env.NODE_ENV === 'development') {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });
}

// =====================================================
// Mount routes di /api/v1/
// =====================================================
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/kost', kostRoutes);
app.use('/api/v1/rooms', roomRoutes);
app.use('/api/v1/residents', residentRoutes);
app.use('/api/v1/bills', billRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/facilities', facilityRoutes);
app.use('/api/v1/complaints', complaintRoutes);
app.use('/api/v1/reports', reportRoutes);
app.use('/api/v1/portal', portalRoutes);

// Health check endpoint
app.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'Multi-Kost API berjalan dengan baik',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Handler untuk route yang tidak ditemukan
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint tidak ditemukan.',
  });
});

// =====================================================
// Global error handler (harus di akhir)
// =====================================================
app.use(errorHandler);

// =====================================================
// Jalankan server
// =====================================================
app.listen(PORT, () => {
  console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
  console.log(`📚 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
