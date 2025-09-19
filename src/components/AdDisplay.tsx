
import React from 'react';
import { Ad } from '@/context/BlogContext';
import { imageUtils } from '@/utils/imageUtils';

interface AdDisplayProps {
  ad: Ad;
  className?: string;
}

const AdDisplay: React.FC<AdDisplayProps> = ({ ad, className = '' }) => {
  return (
    <div className={`rounded-lg overflow-hidden shadow-md ${className}`}>
      <a 
        href={ad.targetUrl} 
        target="_blank" 
        rel="noopener noreferrer"
        className="block relative group"
      >
        <span className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">Ad</span>
        <img
          src={imageUtils.getImageUrl(ad.imageUrl)}
          alt={ad.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = imageUtils.getPlaceholderUrl(400, 225, 'Ad Image Not Found');
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end p-4">
          <h3 className="text-white font-semibold">{ad.title}</h3>
        </div>
      </a>
    </div>
  );
};

export default AdDisplay;
