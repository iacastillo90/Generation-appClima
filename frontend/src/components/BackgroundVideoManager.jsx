import { useEffect, useState } from 'react';
import './BackgroundVideoManager.css';

// Diccionario de Imágenes de Alta Calidad (Unsplash) para efecto Ken Burns / Slideshow
const IMAGE_MAP = {
  'CLEAR_SKY': [
    'https://images.unsplash.com/photo-1601297183305-6df142704ea2?q=80&w=1920&auto=format&fit=crop', // Cielo claro
    'https://images.unsplash.com/photo-1536514072410-5019a3c69182?q=80&w=1920&auto=format&fit=crop', // Cielo soleado
    'https://images.unsplash.com/photo-1506501139174-099022df5260?q=80&w=1920&auto=format&fit=crop'  // Noche estrellada clara
  ],
  'CLOUDY': [
    'https://images.unsplash.com/photo-1534088568595-fc40b92850c9?q=80&w=1920&auto=format&fit=crop', // Nubes grises
    'https://images.unsplash.com/photo-1499346030926-9a72daac6c63?q=80&w=1920&auto=format&fit=crop', // Nubes épicas
    'https://images.unsplash.com/photo-1501630834273-4b5604d2ee31?q=80&w=1920&auto=format&fit=crop'  // Nubes de tormenta lejana
  ],
  'RAIN': [
    'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?q=80&w=1920&auto=format&fit=crop', // Lluvia en ciudad
    'https://images.unsplash.com/photo-1519692933481-e162a57d6721?q=80&w=1920&auto=format&fit=crop', // Lluvia vidrio
    'https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?q=80&w=1920&auto=format&fit=crop'  // Gotas intensas
  ],
  'SHOWERS': [
    'https://images.unsplash.com/photo-1519692933481-e162a57d6721?q=80&w=1920&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1428592953211-077101b2021b?q=80&w=1920&auto=format&fit=crop'
  ],
  'THUNDERSTORM': [
    'https://images.unsplash.com/photo-1605727216801-e27ce1d0ce3c?q=80&w=1920&auto=format&fit=crop', // Rayo oscuro
    'https://images.unsplash.com/photo-1472145246862-b24cf25c4a36?q=80&w=1920&auto=format&fit=crop'
  ],
  'SNOW': [
    'https://images.unsplash.com/photo-1478265409131-1f65c88f965c?q=80&w=1920&auto=format&fit=crop', // Nieve bosque
    'https://images.unsplash.com/photo-1542601098-3adb3bd71ed0?q=80&w=1920&auto=format&fit=crop'  // Ciudad nevada
  ],
  'FOG': [
    'https://images.unsplash.com/photo-1485594050903-8e8ee7fb6272?q=80&w=1920&auto=format&fit=crop', // Niebla espesa
    'https://images.unsplash.com/photo-1438803235109-d737bc3129ec?q=80&w=1920&auto=format&fit=crop'
  ],
  'UNKNOWN': [
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1920&auto=format&fit=crop', // Espacio / Tierra
    'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1920&auto=format&fit=crop'  // Server Scifi oscuro
  ]
};

// Mantendremos el mismo nombre de componente para no romper App.jsx
export default function BackgroundVideoManager({ conditionTheme = 'UNKNOWN' }) {
  const [imagesArray, setImagesArray] = useState(IMAGE_MAP['UNKNOWN']);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Al cambiar el clima, cargamos el array de ese clima e iniciamos en 0
  useEffect(() => {
    const newImages = IMAGE_MAP[conditionTheme] || IMAGE_MAP['UNKNOWN'];
    setImagesArray(newImages);
    setCurrentIndex(0);
  }, [conditionTheme]);

  // Efecto de rotación muy rápida tipo Slideshow inmersivo (cada 6 segundos)
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % imagesArray.length);
    }, 6000); 
    
    return () => clearInterval(interval);
  }, [imagesArray.length]);

  return (
    <div className="bg-video-container">
      {/* Tinte Oscuro Sci-Fi Overlay para asegurar legibilidad */}
      <div className="bg-video-overlay"></div>
      
      {/* Map de imágenes con Crossfade y Ken Burns */}
      {imagesArray.map((url, idx) => (
        <div
          key={url}
          className={`bg-image-layer ${idx === currentIndex ? 'active' : ''}`}
          style={{ backgroundImage: `url(${url})` }}
        />
      ))}
    </div>
  );
}
