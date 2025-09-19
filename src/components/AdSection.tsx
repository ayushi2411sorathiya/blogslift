
import React, { useEffect } from 'react';
import { useBlog } from '@/context/BlogContext';
import AdDisplay from './AdDisplay';

interface AdSectionProps {
  position: 'sidebar' | 'in-content' | 'homepage' | 'blog-detail';
  className?: string;
  maxAds?: number;
}

const AdSection: React.FC<AdSectionProps> = ({ 
  position, 
  className = '', 
  maxAds = 3 
}) => {
  const { getAdsByPosition, ads, fetchAllAds } = useBlog();
  
  // Fetch ads when component mounts
  useEffect(() => {
    fetchAllAds();
  }, []);
  
  const filteredAds = getAdsByPosition(position).slice(0, maxAds);

  if (filteredAds.length === 0) {
    return (
      <div className={`text-center p-4 text-muted-foreground ${className}`}>
        <p className="text-sm">No active ads for this position</p>
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      <h3 className="text-sm font-medium text-muted-foreground mb-3">Sponsored</h3>
      {filteredAds.map((ad) => (
        <AdDisplay 
          key={ad.id} 
          ad={ad} 
          className="mb-4"
        />
      ))}
    </div>
  );
};

export default AdSection;
