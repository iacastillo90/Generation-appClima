import express from 'express';
import { getWeatherData, reverseGeocode } from '../controllers/weather.controller.js';

const router = express.Router();

// Ruta para obtener la ciudad basada en Latitud/Longitud (Nominatim)
router.post('/geocode', reverseGeocode);

// Ruta para obtener telemetría climática (Open-Meteo)
router.post('/data', getWeatherData);

export default router;
