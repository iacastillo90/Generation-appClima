import express from 'express';
import cors from 'cors';
import weatherRoutes from './routes/weather.routes.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); // Allow frontend requests
app.use(express.json());

// Main Routes
app.use('/api/weather', weatherRoutes);

// General health check
app.get('/health', (req, res) => {
  res.json({ status: 'Atmosphere Engine BFF Running' });
});

app.listen(PORT, () => {
  console.log(`[BFF] Server listening on port ${PORT}`);
});
