import axios from 'axios';

// Mapeo de códigos WMO (Open-Meteo) a nuestro sistema de videos/estados UI
const mapWeatherCode = (code) => {
  if (code === 0) return 'CLEAR_SKY';
  if ([1, 2, 3].includes(code)) return 'CLOUDY';
  if ([45, 48].includes(code)) return 'FOG';
  if ([51, 53, 55, 56, 57].includes(code)) return 'DRIZZLE';
  if ([61, 63, 65, 66, 67].includes(code)) return 'RAIN';
  if ([71, 73, 75, 77].includes(code)) return 'SNOW';
  if ([80, 81, 82].includes(code)) return 'SHOWERS';
  if ([85, 86].includes(code)) return 'SNOW_SHOWERS';
  if ([95, 96, 99].includes(code)) return 'THUNDERSTORM';
  return 'UNKNOWN';
};

// 1. Geolocalización Inversa (Nominatim)
export const reverseGeocode = async (req, res) => {
  try {
    const { lat, lon } = req.body;
    
    if (!lat || !lon) {
      return res.status(400).json({ error: 'Latitud y Longitud son requeridas.' });
    }

    // Consultamos API de Nominatim
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10`;
    
    console.log(`[Nominatim] Solicitando ciudad para coordenadas: ${lat}, ${lon}`);
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'FuturisticWeatherApp/1.0' // Requiere user agent custom por ToS
      }
    });

    const data = response.data;
    // Nominatim puede responder village, town o city
    const cityName = data.address.city || data.address.town || data.address.village || data.address.state || 'Localidad Desconocida';
    const countryName = data.address.country || '';

    res.json({
      city: cityName,
      country: countryName,
      displayName: `${cityName}, ${countryName}`
    });

  } catch (error) {
    console.error('[Nominatim Error]', error.message);
    res.status(500).json({ error: 'Error resolviendo la ubicación' });
  }
};

// 2. Consulta de Telemetría (Open-Meteo)
export const getWeatherData = async (req, res) => {
  try {
    const { lat, lon } = req.body;

    if (!lat || !lon) {
      return res.status(400).json({ error: 'Latitud y Longitud son requeridas.' });
    }

    // Consulta de alta densidad a Open-Meteo
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,uv_index&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max&timezone=auto`;

    console.log(`[Open-Meteo] Obteniendo telemetría para: ${lat}, ${lon}`);
    const response = await axios.get(url);
    const data = response.data;

    // Estructuramos la respuesta Sci-Fi friendly
    const payload = {
      current: {
        temperature: data.current.temperature_2m,
        feelsLike: data.current.apparent_temperature,
        humidity: data.current.relative_humidity_2m,
        windSpeed: data.current.wind_speed_10m,
        uvIndex: data.current.uv_index,
        isDay: data.current.is_day === 1,
        conditionCode: data.current.weather_code,
        conditionTheme: mapWeatherCode(data.current.weather_code) // El string clave para el Frontend
      },
      forecast: {
        daily: data.daily.time.slice(0, 3).map((time, index) => ({
          date: time,
          maxTemp: data.daily.temperature_2m_max[index],
          minTemp: data.daily.temperature_2m_min[index],
          conditionTheme: mapWeatherCode(data.daily.weather_code[index])
        }))
      }
    };

    res.json(payload);
  } catch (error) {
    console.error('[Open-Meteo Error]', error.message);
    res.status(500).json({ error: 'Fallo al obtener datos atmosféricos' });
  }
};
