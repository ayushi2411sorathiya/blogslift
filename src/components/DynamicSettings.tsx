import React from 'react';
import { useSettings } from '@/context/SettingsContext';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ProfileImageUpload from './ProfileImageUpload';
import {
  Globe,
  Mail,
  Phone,
  MapPin,
  ExternalLink,
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  Youtube,
  Heart,
  Copyright,
  Settings as SettingsIcon,
  User,
  Moon,
  Sun,
  Bell,
  Shield,
  LogOut,
  Trash2
} from 'lucide-react';
import { toast } from 'sonner';
import { userService } from '@/services/api';
import { imageUtils } from '@/utils/imageUtils';

interface DynamicSettingsProps {
  type?: 'footer' | 'contact' | 'social' | 'info' | 'user-settings';
  className?: string;
}

const DynamicSettings: React.FC<DynamicSettingsProps> = ({ 
  type = 'footer', 
  className = '' 
}) => {
  const { settings } = useSettings();
  const { user, updateUserProfile } = useAuth();
  const { theme, toggleTheme } = useTheme();

  if (!settings && type !== 'user-settings') {
    return null;
  }

  const renderSocialLinks = () => {
    const socialLinks = [
      { key: 'twitter', icon: Twitter, color: 'text-blue-500', bgColor: 'bg-blue-100' },
      { key: 'facebook', icon: Facebook, color: 'text-blue-600', bgColor: 'bg-blue-100' },
      { key: 'instagram', icon: Instagram, color: 'text-pink-600', bgColor: 'bg-pink-100' },
      { key: 'linkedin', icon: Linkedin, color: 'text-blue-700', bgColor: 'bg-blue-100' },
      { key: 'youtube', icon: Youtube, color: 'text-red-600', bgColor: 'bg-red-100' }
    ];

    return (
      <div className="flex flex-wrap gap-2">
        {socialLinks.map(({ key, icon: Icon, color, bgColor }) => {
          const url = settings?.social?.[key];
          if (!url) return null;
          
          return (
            <a
              key={key}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 ${color}`}
            >
              <div className={`h-6 w-6 rounded-full ${bgColor} flex items-center justify-center`}>
                <Icon size={14} />
              </div>
              {key.charAt(0).toUpperCase() + key.slice(1)}
            </a>
          );
        })}
      </div>
    );
  };

  const renderFooterLinks = () => {
    const links = settings?.footer?.links || [];
    
    if (links.length === 0) return null;

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {links.map((link: any, index: number) => (
          <a
            key={index}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
          >
            {link.label}
            <ExternalLink size={12} />
          </a>
        ))}
      </div>
    );
  };

  const renderContactInfo = () => {
    const contactInfo = [];
    
    if (settings?.site?.contactEmail) {
      contactInfo.push({
        icon: Mail,
        label: 'Contact Email',
        value: settings.site.contactEmail,
        href: `mailto:${settings.site.contactEmail}`
      });
    }
    
    if (settings?.site?.supportEmail) {
      contactInfo.push({
        icon: Mail,
        label: 'Support Email',
        value: settings.site.supportEmail,
        href: `mailto:${settings.site.supportEmail}`
      });
    }

    if (contactInfo.length === 0) return null;

    return (
      <div className="space-y-3">
        {contactInfo.map((info, index) => (
          <div key={index} className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
              <info.icon size={16} className="text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">{info.label}</p>
              <a 
                href={info.href}
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                {info.value}
              </a>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderSiteInfo = () => {
    return (
      <div className="space-y-4">
        {settings?.site?.title && (
          <div>
            <h3 className="text-lg font-semibold">{settings.site.title}</h3>
            {settings.site?.description && (
              <p className="text-sm text-muted-foreground mt-1">
                {settings.site.description}
              </p>
            )}
          </div>
        )}
        
        {settings?.site?.keywords && (
          <div className="flex flex-wrap gap-1">
            {settings.site.keywords.split(',').map((keyword: string, index: number) => (
              <Badge key={index} variant="secondary" className="text-xs">
                {keyword.trim()}
              </Badge>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderUserSettings = () => {
    const [profileData, setProfileData] = React.useState({
      name: user?.name || '',
      email: user?.email || '',
      profileImage: user?.profileImage || ''
    });
    const [selectedImageFile, setSelectedImageFile] = React.useState<File | null>(null);
    const [isUpdating, setIsUpdating] = React.useState(false);

    const handleProfileUpdate = async () => {
      setIsUpdating(true);
      try {
        const updateData: any = {
          name: profileData.name,
          email: profileData.email
        };
        
        if (selectedImageFile) {
          updateData.profileImage = selectedImageFile;
        }
        
        const updatedUser = await userService.updateProfile(updateData);
        updateUserProfile(updatedUser);
        setSelectedImageFile(null);
        showSuccessToast('Profile updated successfully!');
      } catch (error) {
        console.error('Error updating profile:', error);
        showErrorToast('Failed to update profile');
      } finally {
        setIsUpdating(false);
      }
    };

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Profile Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User size={20} />
              Profile Information
            </CardTitle>
            <CardDescription>Update your personal details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input 
                id="name" 
                value={profileData.name} 
                onChange={(e) => setProfileData({...profileData, name: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                type="email" 
                value={profileData.email}
                onChange={(e) => setProfileData({...profileData, email: e.target.value})} 
              />
            </div>
            <div className="space-y-2">
              <Label>Profile Image</Label>
              <ProfileImageUpload
                currentImage={profileData.profileImage}
                onImageChange={setSelectedImageFile}
                userName={profileData.name}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button 
              onClick={handleProfileUpdate} 
              disabled={isUpdating}
            >
              {isUpdating ? 'Saving...' : 'Save Changes'}
            </Button>
          </CardFooter>
        </Card>
        
        {/* Preferences */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <SettingsIcon size={20} />
                Preferences
              </CardTitle>
              <CardDescription>Manage your account settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Dark Mode</h4>
                  <p className="text-sm text-muted-foreground">Toggle between light and dark theme</p>
                </div>
                <div className="flex items-center space-x-2">
                  <Sun className="h-4 w-4" />
                  <Switch checked={theme === 'dark'} onCheckedChange={toggleTheme} />
                  <Moon className="h-4 w-4" />
                </div>
              </div>
              
              <div className="flex items-center justify-between pt-2">
                <div>
                  <h4 className="font-medium">Email Notifications</h4>
                  <p className="text-sm text-muted-foreground">Receive emails about new content</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
          
          {/* Site Information */}
          {settings && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe size={20} />
                  Site Information
                </CardTitle>
                <CardDescription>About this platform</CardDescription>
              </CardHeader>
              <CardContent>
                {renderSiteInfo()}
                {renderContactInfo()}
              </CardContent>
            </Card>
          )}
          
          {/* Account Actions */}
          <Card className="border-destructive/50">
            <CardHeader>
              <CardTitle className="text-destructive flex items-center gap-2">
                <Shield size={20} />
                Danger Zone
              </CardTitle>
              <CardDescription>Irreversible account actions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Log out from all devices</h4>
                  <p className="text-sm text-muted-foreground">End all active sessions</p>
                </div>
                <Button size="sm" variant="outline">
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out all
                </Button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Delete Account</h4>
                  <p className="text-sm text-muted-foreground">Permanently delete your account and data</p>
                </div>
                <Button variant="destructive" size="sm">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Account
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  switch (type) {
    case 'footer':
      return (
        <footer className={`bg-background border-t ${className}`}>
          <div className="container mx-auto px-4 py-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {/* Site Info */}
              <div className="space-y-4">
                {settings?.site?.logo?.light && (
                  <img 
                    src={settings.site.logo.light} 
                    alt={settings.site?.title || 'Logo'} 
                    className="h-8 w-auto"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                )}
                {renderSiteInfo()}
                {renderSocialLinks()}
              </div>

              {/* Footer Links */}
              <div className="space-y-4">
                <h4 className="font-semibold">Quick Links</h4>
                {renderFooterLinks()}
              </div>

              {/* Contact Info */}
              <div className="space-y-4">
                <h4 className="font-semibold">Contact</h4>
                {renderContactInfo()}
              </div>

              {/* Copyright */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Heart size={14} className="text-red-500" />
                  <span>Made with love</span>
                </div>
                {settings?.site?.footerText && (
                  <p className="text-sm text-muted-foreground">
                    {settings.site.footerText}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  © {new Date().getFullYear()} {settings?.site?.title || 'Your Site'}. All rights reserved.
                </p>
              </div>
            </div>
          </div>
        </footer>
      );

    case 'contact':
      return (
        <Card className={className}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe size={20} />
              Contact Information
            </CardTitle>
            <CardDescription>
              Get in touch with us
            </CardDescription>
          </CardHeader>
          <CardContent>
            {renderContactInfo()}
          </CardContent>
        </Card>
      );

    case 'social':
      return (
        <Card className={className}>
          <CardHeader>
            <CardTitle>Follow Us</CardTitle>
            <CardDescription>
              Connect with us on social media
            </CardDescription>
          </CardHeader>
          <CardContent>
            {renderSocialLinks()}
          </CardContent>
        </Card>
      );

    case 'info':
      return (
        <Card className={className}>
          <CardHeader>
            <CardTitle>About</CardTitle>
          </CardHeader>
          <CardContent>
            {renderSiteInfo()}
          </CardContent>
        </Card>
      );

    case 'user-settings':
      return renderUserSettings();

    default:
      return null;
  }
};

export default DynamicSettings; 