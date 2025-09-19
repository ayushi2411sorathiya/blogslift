import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Calendar, Gift, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface FestivalTheme {
  _id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  theme: {
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    backgroundColor: string;
    textColor: string;
  };
  hero: {
    title: string;
    subtitle?: string;
    description?: string;
    backgroundImage?: string;
    buttonText?: string;
    buttonUrl?: string;
  };
  content: {
    announcement?: string;
    specialMessage?: string;
    featuredImage?: string;
  };
  decorations: {
    showBanner: boolean;
    showConfetti: boolean;
    showSpecialEffects: boolean;
  };
}

const FestivalThemeBanner: React.FC = () => {
  const [festivalTheme, setFestivalTheme] = useState<FestivalTheme | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [showConfetti, setShowConfetti] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchActiveFestivalTheme();
  }, []);

  const fetchActiveFestivalTheme = async () => {
    try {
      const response = await fetch('/api/festival-themes/active');
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data) {
          setFestivalTheme(data.data);
          if (data.data.decorations.showConfetti) {
            setShowConfetti(true);
            // Hide confetti after 5 seconds
            setTimeout(() => setShowConfetti(false), 5000);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching festival theme:', error);
    }
  };

  const handleButtonClick = () => {
    if (festivalTheme?.hero?.buttonUrl) {
      if (festivalTheme.hero.buttonUrl.startsWith('/')) {
        navigate(festivalTheme.hero.buttonUrl);
      } else {
        window.open(festivalTheme.hero.buttonUrl, '_blank');
      }
    }
  };

  const handleClose = () => {
    setIsVisible(false);
  };

  if (!festivalTheme || !isVisible) return null;

  const theme = festivalTheme.theme;
  const hero = festivalTheme.hero;

  return (
    <>
      {/* Confetti Effect */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 3}s`
              }}
            >
              <div
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor: [theme.primaryColor, theme.secondaryColor, theme.accentColor][
                    Math.floor(Math.random() * 3)
                  ]
                }}
              />
            </div>
          ))}
        </div>
      )}

      {/* Festival Banner */}
      <div
        className="relative overflow-hidden"
        style={{
          backgroundColor: theme.backgroundColor,
          color: theme.textColor
        }}
      >
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
        </div>

        <div className="container mx-auto px-4 py-8 relative z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Gift className="h-6 w-6" style={{ color: theme.accentColor }} />
                <Sparkles className="h-5 w-5" style={{ color: theme.secondaryColor }} />
              </div>
              <div>
                <h2 className="text-2xl font-bold">{festivalTheme.name}</h2>
                <p className="text-sm opacity-80">{festivalTheme.description}</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm">
                <Calendar className="h-4 w-4" />
                <span>
                  {new Date(festivalTheme.startDate).toLocaleDateString()} - {new Date(festivalTheme.endDate).toLocaleDateString()}
                </span>
              </div>
              
              {hero.buttonText && (
                <Button
                  onClick={handleButtonClick}
                  className="font-semibold"
                  style={{
                    backgroundColor: theme.primaryColor,
                    color: theme.textColor,
                    borderColor: theme.primaryColor
                  }}
                >
                  {hero.buttonText}
                </Button>
              )}
              
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClose}
                className="p-2"
                style={{ color: theme.textColor }}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Hero Content */}
          {hero.title && (
            <div className="mt-8 text-center">
              <h1 className="text-4xl md:text-6xl font-bold mb-4" style={{ color: theme.primaryColor }}>
                {hero.title}
              </h1>
              {hero.subtitle && (
                <h2 className="text-2xl md:text-3xl font-semibold mb-4" style={{ color: theme.secondaryColor }}>
                  {hero.subtitle}
                </h2>
              )}
              {hero.description && (
                <p className="text-lg md:text-xl max-w-3xl mx-auto opacity-90">
                  {hero.description}
                </p>
              )}
            </div>
          )}

          {/* Special Message */}
          {festivalTheme.content.specialMessage && (
            <Card className="mt-6 p-4 border-0" style={{ backgroundColor: `${theme.primaryColor}20` }}>
              <div className="flex items-center space-x-3">
                <Sparkles className="h-5 w-5" style={{ color: theme.accentColor }} />
                <p className="font-medium">{festivalTheme.content.specialMessage}</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </>
  );
};

export default FestivalThemeBanner;
