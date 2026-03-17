import { useState, useCallback } from 'react';
import axios from 'axios';

// La URL del Backend es dinámica según el ambiente (VITE_BACKEND_URL en .env o Vercel settings)
const baseUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
const BFF_URL = `${baseUrl}/api/weather`;

export function useWeatherSync() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [locationName, setLocationName] = useState('Esperando conexión...');

  const fetchWeatherData = async (lat, lon, fallbackName = null) => {
    try {
      // 1. Obtener Nombre de la Ciudad
      const geoRes = await axios.post(`${BFF_URL}/geocode`, { lat, lon });
      setLocationName(geoRes.data.displayName || fallbackName || 'Ubicación Desconocida');

      // 2. Obtener Telemetría Climática
      const weatherRes = await axios.post(`${BFF_URL}/data`, { lat, lon });
      setData(weatherRes.data);
    } catch (err) {
      console.error('[Error fetching weather data]', err);
      throw new Error('Sincronización global fallida. La red BFF podría estar apagada.');
    }
  };

  const syncByIP = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setLocationName('Buscando IP...');
      const ipRes = await axios.get('https://get.geojs.io/v1/ip/geo.json');
      const lat = parseFloat(ipRes.data.latitude);
      const lon = parseFloat(ipRes.data.longitude);
      await fetchWeatherData(lat, lon, `${ipRes.data.city}, ${ipRes.data.country}`);
    } catch (err) {
      console.warn('IP Sync warning:', err.message);
      setError('Fallo al obtener ubicación por IP.');
    } finally {
      setLoading(false);
    }
  }, []);

  const syncByGPS = useCallback(async () => {
    setLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      setError('Geolocalización no soportada en este navegador.');
      setLoading(false);
      return;
    }

    setLocationName('Buscando señal GPS...');

    const getPosition = () => {
      return new Promise((resolve, reject) => {
        let isResolved = false;
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            if (isResolved) return;
            isResolved = true;
            resolve(pos);
          },
          (err) => {
            if (isResolved) return;
            isResolved = true;
            reject(err);
          },
          { timeout: 15000, maximumAge: Infinity }
        );
        setTimeout(() => {
          if (!isResolved) {
            isResolved = true;
            reject(new Error('GPS_TIMEOUT'));
          }
        }, 15000);
      });
    };

    try {
      const position = await getPosition();
      const { latitude, longitude } = position.coords;
      await fetchWeatherData(latitude, longitude);
    } catch (err) {
      console.warn('GPS Sync warning:', err.message);
      setError('No se pudo acceder al GPS. Asegúrate de dar permisos.');
    } finally {
      setLoading(false);
    }
  }, []);

  const syncByCity = useCallback(async (cityName) => {
    if (!cityName) return;
    setLoading(true);
    setError(null);
    setLocationName(`Buscando ${cityName}...`);

    try {
      const nomRes = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(cityName)}&limit=1`);
      if (nomRes.data && nomRes.data.length > 0) {
        const lat = parseFloat(nomRes.data[0].lat);
        const lon = parseFloat(nomRes.data[0].lon);
        await fetchWeatherData(lat, lon, nomRes.data[0].display_name);
      } else {
        throw new Error('Ciudad no encontrada');
      }
    } catch (err) {
      console.warn('City Sync warning:', err.message);
      setError('Error al buscar la ciudad especificada.');
    } finally {
      setLoading(false);
    }
  }, []);

  // performSync ya no hace todo por defecto para dar paso a la elección del usuario
  // pero lo mantenemos para recargar
  const performSync = useCallback(async () => {
    // Si ya tenemos data, podemos usar la IP como fallback para resync 
    // o simplemente no hacer nada ya que ahora son acciones manuales.
    await syncByIP();
  }, [syncByIP]);

  return { data, loading, error, locationName, syncByIP, syncByGPS, syncByCity, performSync };
}
