
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));


import generateRoutes from './src/routes/generate.js';
import recordRoutes from './src/routes/record.js';
import episodeRoutes from './src/routes/episodes.js';
import analyticsRoutes from './src/routes/analytics.js';

// Routes
app.use('/api/generate', generateRoutes);
app.use('/api/record', recordRoutes);
app.use('/api/episodes', episodeRoutes);
app.use('/api/analytics', analyticsRoutes);

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'PodcastG API is running' });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
