const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { authMiddleware } = require('./middleware/auth');
const videoRoutes = require('./routes/video');
const aiRoutes = require('./routes/ai');
const userRoutes = require('./routes/user');
const jobRoutes = require('./routes/job');

const app = express();

// Security & Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Routes
app.use('/api/v1/video', authMiddleware, videoRoutes);
app.use('/api/v1/ai', authMiddleware, aiRoutes);
app.use('/api/v1/user', userRoutes);
app.use('/api/v1/jobs', authMiddleware, jobRoutes);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date() });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});