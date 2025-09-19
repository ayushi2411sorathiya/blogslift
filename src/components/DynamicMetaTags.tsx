import { useEffect } from 'react';

interface DynamicMetaTagsProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: string;
}

const DynamicMetaTags: React.FC<DynamicMetaTagsProps> = ({
  title = 'BlogVerse - Share Your Knowledge',
  description = 'A modern blogging platform for sharing knowledge and selling eBooks',
  image = 'https://lovable.dev/opengraph-image-p98pqg.png',
  url = window.location.href,
  type = 'website'
}) => {
  useEffect(() => {
    // Update or create meta tags
    const updateMetaTag = (property: string, content: string) => {
      let meta = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement;
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('property', property);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    const updateNameTag = (name: string, content: string) => {
      let meta = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement;
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', name);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    // Update title
    document.title = title;

    // Update description
    updateNameTag('description', description);

    // Update Open Graph tags
    updateMetaTag('og:title', title);
    updateMetaTag('og:description', description);
    updateMetaTag('og:image', image);
    updateMetaTag('og:url', url);
    updateMetaTag('og:type', type);

    // Update Twitter tags
    updateNameTag('twitter:title', title);
    updateNameTag('twitter:description', description);
    updateNameTag('twitter:image', image);
    updateNameTag('twitter:url', url);

    // Cleanup function to reset to default values when component unmounts
    return () => {
      document.title = 'BlogVerse - Share Your Knowledge';
      updateNameTag('description', 'A modern blogging platform for sharing knowledge and selling eBooks');
      updateMetaTag('og:title', 'BlogVerse - Share Your Knowledge');
      updateMetaTag('og:description', 'A modern blogging platform for sharing knowledge and selling eBooks');
      updateMetaTag('og:image', 'https://lovable.dev/opengraph-image-p98pqg.png');
      updateMetaTag('og:url', window.location.origin);
      updateMetaTag('og:type', 'website');
      updateNameTag('twitter:title', 'BlogVerse - Share Your Knowledge');
      updateNameTag('twitter:description', 'A modern blogging platform for sharing knowledge and selling eBooks');
      updateNameTag('twitter:image', 'https://lovable.dev/opengraph-image-p98pqg.png');
      updateNameTag('twitter:url', window.location.origin);
    };
  }, [title, description, image, url, type]);

  return null; // This component doesn't render anything
};

export default DynamicMetaTags; 