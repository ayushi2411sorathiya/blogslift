import React, { useEffect, useState } from 'react';
import api from '@/services/api';

const FestivalBackground: React.FC = () => {
  const [imageUrl, setImageUrl] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.get('/festival-themes/active');
        const theme = res.data.data;
        const bg = theme?.hero?.backgroundImage;
        if (!cancelled && typeof bg === 'string' && bg.length > 0) {
          // Resolve absolute URL for backend-served static files
          const base = (api.defaults?.baseURL || '').replace(/\/?api\/?$/, '');
          const resolved = bg.startsWith('http') ? bg : `${base}${bg}`;
          setImageUrl(resolved || bg);
        }
      } catch (e) {
        // ignore
      }
    })();
    return () => { cancelled = true; };
  }, []);

  if (!imageUrl) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 opacity-70"
      style={{
        backgroundImage: `url(${imageUrl})`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    />
  );
};

export default FestivalBackground;
