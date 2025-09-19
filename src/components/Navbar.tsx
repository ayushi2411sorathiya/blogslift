
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useSettings } from '@/context/SettingsContext';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Moon, Sun, User, LogOut, Settings, Menu, X } from 'lucide-react';
import { imageUtils } from '@/utils/imageUtils';
import NotificationBell from './NotificationBell';
import SearchBar from './SearchBar';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { settings } = useSettings();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Determine logo (light/dark) based on theme
  const logoUrl = theme === 'dark'
    ? settings?.site?.logo?.dark 
      ? imageUtils.getSettingsImageUrl(settings.site.logo.dark)
      : '/placeholder.svg'
    : settings?.site?.logo?.light 
      ? imageUtils.getSettingsImageUrl(settings.site.logo.light)
      : '/placeholder.svg';

  return (
    <nav className="bg-background shadow-sm fixed w-full z-20">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/" className="flex items-center space-x-2">
          <img 
            src={logoUrl} 
            alt="Logo" 
            className="h-8 w-auto"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/placeholder.svg';
            }}
          />
        </Link>
        
        {/* Navigation Menu */}
        <div className="hidden md:flex items-center space-x-6">
          <Link to="/" className="text-sm font-medium hover:text-primary transition-colors">
            Home
          </Link>
          <Link to="/blogs" className="text-sm font-medium hover:text-primary transition-colors">
            Blogs
          </Link>
          <Link to="/ebooks" className="text-sm font-medium hover:text-primary transition-colors">
            eBooks
          </Link>
          <Link to="/quiz" className="text-sm font-medium hover:text-primary transition-colors">
            Quiz
          </Link>
          {user && (
            <Link to="/create-blog" className="text-sm font-medium hover:text-primary transition-colors">
              Write
            </Link>
          )}
        </div>

        {/* Search Bar */}
        <div className="hidden md:block">
          <SearchBar />
        </div>
        
        <div className="flex items-center space-x-1 md:space-x-4">
          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={toggleTheme}
            className="p-2 hover:bg-transparent hover:text-current focus-visible:ring-0"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </Button>

          {user ? (
            <>
              <NotificationBell />
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="p-2 hover:bg-transparent hover:text-current focus-visible:ring-0">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user.profileImage ? imageUtils.getImageUrl(user.profileImage) : undefined} alt={user.name || user.email || 'User'} />
                      <AvatarFallback className="bg-primary text-white font-semibold">
                        {(user.name || user.email || 'U').trim().charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => navigate('/profile')}>
                    <User size={16} className="mr-2" />
                    Profile
                  </DropdownMenuItem>
                  {user.role === 'admin' && (
                    <DropdownMenuItem onClick={() => navigate('/admin')}>
                      <Settings size={16} className="mr-2" />
                      Admin Panel
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut size={16} className="mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex items-center space-x-2">
              <Button variant="ghost" onClick={() => navigate('/login')}>
                Login
              </Button>
              <Button onClick={() => navigate('/register')}>
                Sign Up
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-background border-t">
          <div className="container mx-auto px-4 py-4 space-y-4">
            {/* Mobile Search Bar */}
            <div className="mb-4">
              <SearchBar />
            </div>
            
            <div className="flex flex-col space-y-2">
              <Link 
                to="/" 
                className="text-sm font-medium hover:text-primary transition-colors py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </Link>
              <Link 
                to="/blogs" 
                className="text-sm font-medium hover:text-primary transition-colors py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Blogs
              </Link>
              <Link 
                to="/ebooks" 
                className="text-sm font-medium hover:text-primary transition-colors py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                eBooks
              </Link>
              <Link 
                to="/quiz" 
                className="text-sm font-medium hover:text-primary transition-colors py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Quiz
              </Link>
              {user && (
                <Link 
                  to="/create-blog" 
                  className="text-sm font-medium hover:text-primary transition-colors py-2"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Write
                </Link>
              )}
            </div>
            
            {!user && (
              <div className="flex flex-col space-y-2 pt-4 border-t">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    navigate('/login');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full"
                >
                  Login
                </Button>
                <Button 
                  onClick={() => {
                    navigate('/register');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full"
                >
                  Sign Up
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
