
import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Linkedin } from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';
import { useTheme } from '@/context/ThemeContext';
import DynamicSettings from './DynamicSettings';
import { imageUtils } from '@/utils/imageUtils';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { settings } = useSettings();
  const { theme } = useTheme();
  
  // Fallback values if settings are not loaded
  const themedLogo = theme === 'dark' 
    ? settings?.site?.logo?.dark 
    : settings?.site?.logo?.light;
  const logoUrl = themedLogo
    ? imageUtils.getSettingsImageUrl(themedLogo)
    : (settings?.site?.footerLogo 
      ? imageUtils.getSettingsImageUrl(settings.site.footerLogo)
      : 'https://placehold.co/120x40/white/000?text=BlogHub');
  const footerText = settings?.site?.footerText || `© ${currentYear} BlogHub. All rights reserved.`;
  const social = settings?.social || {};
  
  // Dynamic page links based on settings
  const dynamicPageLinks = [
    { label: 'About Us', url: '/page/about', enabled: settings?.pages?.about?.enabled },
    { label: 'Contact Us', url: '/page/contact', enabled: settings?.pages?.contact?.enabled },
    { label: 'Privacy Policy', url: '/page/privacy', enabled: settings?.pages?.privacy?.enabled },
    { label: 'Terms & Conditions', url: '/page/terms', enabled: settings?.pages?.terms?.enabled },
    { label: 'FAQ', url: '/page/faq', enabled: settings?.pages?.faq?.enabled },
    { label: 'Help Center', url: '/page/help', enabled: settings?.pages?.help?.enabled }
  ].filter(link => link.enabled);

  // Use custom footer links if available, otherwise use dynamic page links
  const validFooterLinks = (settings?.footer?.links || [])
    .filter((l: any) => l?.enabled !== false && l?.label && l?.url);
    console.log("validFooterLinks>>",validFooterLinks)
  // const footerLinks = validFooterLinks.length > 0 ? validFooterLinks : dynamicPageLinks;

  // If settings are loaded, use the dynamic footer
  if (settings) {
    return (
      <footer className="bg-gradient-primary text-white pt-12 pb-6">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Brand */}
            <div className="col-span-1">
              <Link to="/" className="flex items-center space-x-2">
                <img 
                  src={logoUrl} 
                  alt="Footer Logo" 
                  className="h-10 w-auto"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://placehold.co/120x40/white/000?text=BlogHub';
                  }}
                />
              </Link>
              <p className="mt-4 text-gray-200">
                {footerText}
              </p>
              <div className="flex mt-6 space-x-4">
                {social.facebook && <a href={social.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors"><Facebook size={20} /></a>}
                {social.instagram && <a href={social.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors"><Instagram size={20} /></a>}
                {social.twitter && <a href={social.twitter} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors"><Twitter size={20} /></a>}
                {social.linkedin && <a href={social.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors"><Linkedin size={20} /></a>}
              </div>
            </div>
            
            {/* Links */}
            <div className="col-span-1">
              <h3 className="text-xl font-semibold mb-4">Explore</h3>
              <ul className="space-y-2">
                {dynamicPageLinks.map((link, idx) => (
                  <li key={idx}><Link to={link.url} className="hover:text-accent transition-colors">{link.label}</Link></li>
                ))}
              </ul>
            </div>

            <div className="col-span-1">
              <h3 className="text-xl font-semibold mb-4">Join</h3>
              <ul className="space-y-2">
                <li><Link to="/register" className="hover:text-accent transition-colors">Register</Link></li>
                <li><Link to="/login" className="hover:text-accent transition-colors">Login</Link></li>
                <li><Link to="/create-blog" className="hover:text-accent transition-colors">Write a Blog</Link></li>
                <li><Link to="/create-ebook" className="hover:text-accent transition-colors">Publish an eBook</Link></li>
              </ul>
            </div>

            <div className="col-span-1">
              <h3 className="text-xl font-semibold mb-4">Information</h3>
              <ul className="space-y-2">
                {validFooterLinks.map((link, idx) => (
                  <li key={idx}><Link to={link.url} className="hover:text-accent transition-colors">{link.label}</Link></li>
                ))}
              </ul>
              <p className="text-sm text-gray-200 mt-4">Support Hours: 24/7 available</p>
            </div>
          </div>
          <div className="border-t border-gray-200/20 mt-10 pt-6 flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm text-gray-200">
              {footerText}
            </p>
            <p className="text-sm text-gray-200 mt-2 md:mt-0">
              Designed with ❤️ for creative minds
            </p>
          </div>
        </div>
      </footer>
    );
  }

  // Fallback footer while settings are loading
  return (
    <footer className="bg-gradient-primary text-white pt-12 pb-6">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1">
            <Link to="/" className="flex items-center space-x-2">
              <img 
                src={logoUrl} 
                alt="Footer Logo" 
                className="h-10 w-auto"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://placehold.co/120x40/white/000?text=BlogHub';
                }}
              />
            </Link>
            <p className="mt-4 text-gray-200">
              {footerText}
            </p>
            <div className="flex mt-6 space-x-4">
              {social.facebook && <a href={social.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors"><Facebook size={20} /></a>}
              {social.instagram && <a href={social.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors"><Instagram size={20} /></a>}
              {social.twitter && <a href={social.twitter} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors"><Twitter size={20} /></a>}
              {social.linkedin && <a href={social.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors"><Linkedin size={20} /></a>}
            </div>
          </div>
          
          {/* Links */}
          <div className="col-span-1">
            <h3 className="text-xl font-semibold mb-4">Explore</h3>
            <ul className="space-y-2">
              {dynamicPageLinks.map((link, idx) => (
                <li key={idx}><Link to={link.url} className="hover:text-accent transition-colors">{link.label}</Link></li>
              ))}
            </ul>
          </div>

          <div className="col-span-1">
            <h3 className="text-xl font-semibold mb-4">Join</h3>
            <ul className="space-y-2">
              <li><Link to="/register" className="hover:text-accent transition-colors">Register</Link></li>
              <li><Link to="/login" className="hover:text-accent transition-colors">Login</Link></li>
              <li><Link to="/create-blog" className="hover:text-accent transition-colors">Write a Blog</Link></li>
              <li><Link to="/create-ebook" className="hover:text-accent transition-colors">Publish an eBook</Link></li>
            </ul>
          </div>

          <div className="col-span-1">
            <h3 className="text-xl font-semibold mb-4">Information</h3>
            <ul className="space-y-2">
              {validFooterLinks.map((link, idx) => (
                <li key={idx}><Link to={link.url} className="hover:text-accent transition-colors">{link.label}</Link></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-200/20 mt-10 pt-6 flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm text-gray-200">
            {footerText}
          </p>
          <p className="text-sm text-gray-200 mt-2 md:mt-0">
            Designed with ❤️ for creative minds
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
