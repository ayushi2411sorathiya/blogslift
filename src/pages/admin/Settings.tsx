
import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { settingsService } from '@/services/api';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import DynamicSettingsDashboard from '@/components/admin/DynamicSettingsDashboard';
import { imageUtils } from '@/utils/imageUtils';
import {
  Settings as SettingsIcon,
  Save,
  Upload,
  Globe,
  Moon,
  Sun,
  PanelLeft,
  PanelRight,
  Instagram,
  Twitter,
  Facebook,
  Linkedin,
  Youtube,
  AlertCircle,
  Eye,
  Edit,
  Shield,
  Lock,
  UserCheck,
  Key,
  Mail
} from 'lucide-react';

const AdminSettings: React.FC = () => {
  const { user } = useAuth();
  const { settings, setSettings, fetchSettings, loading } = useSettings();
  const [form, setForm] = useState<any>(settings);
  const [activeTab, setActiveTab] = useState('general');
  const [logoLightFile, setLogoLightFile] = useState<File | null>(null);
  const [logoDarkFile, setLogoDarkFile] = useState<File | null>(null);
  const [faviconFile, setFaviconFile] = useState<File | null>(null);
  const [footerLogoFile, setFooterLogoFile] = useState<File | null>(null);
  const [viewMode, setViewMode] = useState<'dashboard' | 'edit'>('dashboard');

  // Sync form state with settings from context
  useEffect(() => {
    if (settings) setForm(settings);
  }, [settings]);

  // Handle input change for simple fields
  const handleChange = (section: string, field: string, value: any) => {
    setForm((prev: any) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  // Handle nested fields like logo
  const handleNestedChange = (section: string, parent: string, field: string, value: any) => {
    setForm((prev: any) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [parent]: {
          ...prev[section]?.[parent],
          [field]: value
        }
      }
    }));
  };

  // Handle footer links
  const handleFooterLinkChange = (index: number, field: string, value: string) => {
    setForm((prev: any) => {
      const newLinks = [...(prev.footer?.links || [])];
      newLinks[index] = { ...newLinks[index], [field]: value };
      return {
        ...prev,
        footer: {
          ...prev.footer,
          links: newLinks
        }
      };
    });
  };

  // Add new footer link
  const addFooterLink = () => {
    setForm((prev: any) => ({
      ...prev,
      footer: {
        ...prev.footer,
        links: [
          ...(prev.footer?.links || []),
          { label: 'New Link', url: '#' }
        ]
      }
    }));
  };

  // Remove footer link
  const removeFooterLink = (index: number) => {
    setForm((prev: any) => ({
      ...prev,
      footer: {
        ...prev.footer,
        links: prev.footer?.links.filter((_: any, i: number) => i !== index)
      }
    }));
  };

  // Handle file input changes
  const handleFileChange = (setter: React.Dispatch<React.SetStateAction<File | null>>) => (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setter(e.target.files[0]);
    }
  };

  // Save all settings
  const saveSettings = async () => {
    try {
      const formData = new FormData();
      // Add images if changed
      if (logoLightFile) formData.append('logoLight', logoLightFile);
      if (logoDarkFile) formData.append('logoDark', logoDarkFile);
      if (faviconFile) formData.append('favicon', faviconFile);
      if (footerLogoFile) formData.append('footerLogo', footerLogoFile);
      // Add all other settings as JSON
      const settingsToSend = { ...form };
      // Remove logo/fields that are files (backend will update if file is sent)
      if (logoLightFile) settingsToSend.site.logo.light = undefined;
      if (logoDarkFile) settingsToSend.site.logo.dark = undefined;
      if (faviconFile) settingsToSend.site.favicon = undefined;
      if (footerLogoFile) settingsToSend.site.footerLogo = undefined;
      formData.append('site', JSON.stringify(settingsToSend.site));
      formData.append('appearance', JSON.stringify(settingsToSend.appearance));
      formData.append('social', JSON.stringify(settingsToSend.social));
      formData.append('footer', JSON.stringify(settingsToSend.footer));
      formData.append('security', JSON.stringify(settingsToSend.security));
      formData.append('hero', JSON.stringify(settingsToSend.hero));
      formData.append('statistics', JSON.stringify(settingsToSend.statistics));
      formData.append('pages', JSON.stringify(settingsToSend.pages));
      formData.append('features', JSON.stringify(settingsToSend.features));
      formData.append('seo', JSON.stringify(settingsToSend.seo));
      await settingsService.updateSettings(formData);
      await fetchSettings();
      toast.success('Settings saved successfully!');
      setLogoLightFile(null);
      setLogoDarkFile(null);
      setFaviconFile(null);
      setFooterLogoFile(null);
    } catch (error) {
      toast.error('Failed to save settings');
    }
  };

  if (loading || !form) return <div className="p-8 text-center">Loading settings...</div>;

  // Dashboard View
  if (viewMode === 'dashboard') {
    return (
      <div className="p-6">
        <DynamicSettingsDashboard onEditSettings={() => setViewMode('edit')} />
      </div>
    );
  }

  // Edit View
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Site Settings</h1>
          <p className="text-muted-foreground">Configure global settings for your platform</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={() => setViewMode('dashboard')}
            className="gap-2"
          >
            <Eye size={16} />
            Dashboard
          </Button>
          <Button onClick={saveSettings} className="gap-2">
            <Save size={16} /> Save All Settings
          </Button>
        </div>
      </div>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-4 grid grid-cols-7">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="hero">Hero Section</TabsTrigger>
          <TabsTrigger value="social">Social Media</TabsTrigger>
          <TabsTrigger value="footer">Footer</TabsTrigger>
          <TabsTrigger value="pages">Pages</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>
        
        {/* General Settings */}
        <TabsContent value="general">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="col-span-2">
              <CardHeader>
                <CardTitle>Site Information</CardTitle>
                <CardDescription>
                  Basic information about your website that appears in search results and browser tabs
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="siteTitle">Site Title</Label>
                  <Input 
                    id="siteTitle" 
                    value={form.site?.title || ''}
                    onChange={e => handleChange('site', 'title', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="siteDescription">Site Description</Label>
                  <Textarea 
                    id="siteDescription" 
                    value={form.site?.description || ''}
                    onChange={e => handleChange('site', 'description', e.target.value)}
                    className="resize-none"
                    placeholder="Brief description of your website (used for SEO)"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="siteKeywords">SEO Keywords</Label>
                  <Input 
                    id="siteKeywords" 
                    value={form.site?.keywords || ''}
                    onChange={e => handleChange('site', 'keywords', e.target.value)}
                    placeholder="Comma-separated keywords for search engines"
                  />
                  <p className="text-xs text-muted-foreground">Separate keywords with commas</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Logos & Branding</CardTitle>
                <CardDescription>
                  Upload your brand logos for light and dark themes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Light Theme Logo</Label>
                  <div className="border rounded-md p-4 bg-white">
                    <AspectRatio ratio={3/1} className="bg-muted">
                                          <img 
                      src={logoLightFile ? URL.createObjectURL(logoLightFile) : (form.site?.logo?.light ? imageUtils.getSettingsImageUrl(form.site.logo.light) : '/placeholder.svg')}
                      alt="Light Logo" 
                      className="object-contain h-full w-full"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/placeholder.svg';
                      }}
                    />
                    </AspectRatio>
                  </div>
                  <div className="flex items-center pt-2">
                    <Input 
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange(setLogoLightFile)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Dark Theme Logo</Label>
                  <div className="border rounded-md p-4 bg-black">
                    <AspectRatio ratio={3/1} className="bg-card">
                      <img 
                        src={logoDarkFile ? URL.createObjectURL(logoDarkFile) : (form.site?.logo?.dark ? imageUtils.getSettingsImageUrl(form.site.logo.dark) : '/placeholder.svg')}
                        alt="Dark Logo" 
                        className="object-contain h-full w-full"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/placeholder.svg';
                        }}
                      />
                    </AspectRatio>
                  </div>
                  <div className="flex items-center pt-2">
                    <Input 
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange(setLogoDarkFile)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="favicon">Favicon</Label>
                  <div className="flex items-center">
                    <div className="h-10 w-10 border rounded-md mr-4 flex items-center justify-center overflow-hidden">
                      <img 
                        src={faviconFile ? URL.createObjectURL(faviconFile) : (form.site?.favicon ? imageUtils.getSettingsImageUrl(form.site.favicon) : '/placeholder.svg')}
                        alt="Favicon" 
                        className="max-h-full"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/placeholder.svg';
                        }}
                      />
                    </div>
                    <Input 
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange(setFaviconFile)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
                <CardDescription>
                  Contact emails shown to users and used for system notifications
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="contactEmail">Public Contact Email</Label>
                  <Input 
                    id="contactEmail" 
                    type="email"
                    value={form.site?.contactEmail || ''}
                    onChange={e => handleChange('site', 'contactEmail', e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">Shown on contact pages and forms</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="supportEmail">Support Email</Label>
                  <Input 
                    id="supportEmail" 
                    type="email"
                    value={form.site?.supportEmail || ''}
                    onChange={e => handleChange('site', 'supportEmail', e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">Used for user support requests</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Appearance Settings */}
        <TabsContent value="appearance">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Theme Settings</CardTitle>
                <CardDescription>
                  Configure how your website looks and feels
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="theme">Default Theme</Label>
                  <Select 
                    value={form.appearance?.theme} 
                    onValueChange={value => handleChange('appearance', 'theme', value)}
                  >
                    <SelectTrigger id="theme">
                      <SelectValue placeholder="Select theme" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="system">
                        <div className="flex items-center gap-2">
                          <div className="h-4 w-4 rounded-full bg-primary flex items-center justify-center">
                            <SettingsIcon size={12} className="text-primary-foreground" />
                          </div>
                          System Default
                        </div>
                      </SelectItem>
                      <SelectItem value="light">
                        <div className="flex items-center gap-2">
                          <div className="h-4 w-4 rounded-full bg-yellow-400 flex items-center justify-center">
                            <Sun size={12} className="text-black" />
                          </div>
                          Light Mode
                        </div>
                      </SelectItem>
                      <SelectItem value="dark">
                        <div className="flex items-center gap-2">
                          <div className="h-4 w-4 rounded-full bg-gray-800 flex items-center justify-center">
                            <Moon size={12} className="text-white" />
                          </div>
                          Dark Mode
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="primaryColor">Primary Color</Label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="color"
                      id="primaryColor"
                      value={form.appearance?.primaryColor || '#9b87f5'}
                      onChange={e => handleChange('appearance', 'primaryColor', e.target.value)}
                      className="h-10 w-10 rounded border cursor-pointer"
                    />
                    <Input 
                      value={form.appearance?.primaryColor || '#9b87f5'}
                      onChange={e => handleChange('appearance', 'primaryColor', e.target.value)}
                      className="flex-1"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="secondaryColor">Secondary Color</Label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="color"
                      id="secondaryColor"
                      value={form.appearance?.secondaryColor || '#f59e0b'}
                      onChange={e => handleChange('appearance', 'secondaryColor', e.target.value)}
                      className="h-10 w-10 rounded border cursor-pointer"
                    />
                    <Input 
                      value={form.appearance?.secondaryColor || '#f59e0b'}
                      onChange={e => handleChange('appearance', 'secondaryColor', e.target.value)}
                      className="flex-1"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="accentColor">Accent Color</Label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="color"
                      id="accentColor"
                      value={form.appearance?.accentColor || '#10b981'}
                      onChange={e => handleChange('appearance', 'accentColor', e.target.value)}
                      className="h-10 w-10 rounded border cursor-pointer"
                    />
                    <Input 
                      value={form.appearance?.accentColor || '#10b981'}
                      onChange={e => handleChange('appearance', 'accentColor', e.target.value)}
                      className="flex-1"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Layout Settings</CardTitle>
                <CardDescription>
                  Configure layout and display options
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="sidebarPosition">Sidebar Position</Label>
                  <Select 
                    value={form.appearance?.sidebarPosition} 
                    onValueChange={value => handleChange('appearance', 'sidebarPosition', value)}
                  >
                    <SelectTrigger id="sidebarPosition">
                      <SelectValue placeholder="Select position" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="left">
                        <div className="flex items-center gap-2">
                          <PanelLeft size={16} />
                          Left Side
                        </div>
                      </SelectItem>
                      <SelectItem value="right">
                        <div className="flex items-center gap-2">
                          <PanelRight size={16} />
                          Right Side
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="featuredSlidesCount">Featured Slides Count</Label>
                  <div className="flex items-center gap-2">
                    <Input 
                      id="featuredSlidesCount"
                      type="number"
                      min="1"
                      max="10"
                      value={form.appearance?.featuredSlidesCount || 3}
                      onChange={e => handleChange('appearance', 'featuredSlidesCount', parseInt(e.target.value) || 1)}
                    />
                    <span className="text-sm text-muted-foreground">slides</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="showLatestBlogs">Show Latest Blogs Section</Label>
                    <p className="text-sm text-muted-foreground">Display recent blog posts on the home page</p>
                  </div>
                  <Switch
                    id="showLatestBlogs"
                    checked={form.appearance?.showLatestBlogs || true}
                    onCheckedChange={value => handleChange('appearance', 'showLatestBlogs', value)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="showPopularBlogs">Show Popular Blogs Section</Label>
                    <p className="text-sm text-muted-foreground">Display most read/liked blog posts</p>
                  </div>
                  <Switch
                    id="showPopularBlogs"
                    checked={form.appearance?.showPopularBlogs || true}
                    onCheckedChange={value => handleChange('appearance', 'showPopularBlogs', value)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="enableComments">Enable Comments</Label>
                    <p className="text-sm text-muted-foreground">Allow users to post comments on content</p>
                  </div>
                  <Switch
                    id="enableComments"
                    checked={form.appearance?.enableComments || true}
                    onCheckedChange={value => handleChange('appearance', 'enableComments', value)}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Hero Section Settings */}
        <TabsContent value="hero">
          <Card>
            <CardHeader>
              <CardTitle>Hero Section Configuration</CardTitle>
              <CardDescription>
                Configure the main hero section on your homepage
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="heroTitle">Hero Title</Label>
                  <Input 
                    id="heroTitle" 
                    value={form.hero?.title || ''}
                    onChange={e => handleChange('hero', 'title', e.target.value)}
                    placeholder="Welcome to Radiant Blog Oasis"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="heroSubtitle">Hero Subtitle</Label>
                  <Input 
                    id="heroSubtitle" 
                    value={form.hero?.subtitle || ''}
                    onChange={e => handleChange('hero', 'subtitle', e.target.value)}
                    placeholder="Discover amazing stories and connect with writers"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="heroDescription">Hero Description</Label>
                <Textarea 
                  id="heroDescription" 
                  value={form.hero?.description || ''}
                  onChange={e => handleChange('hero', 'description', e.target.value)}
                  placeholder="Join our community of writers and readers. Share your stories, read amazing content, and connect with like-minded people."
                  className="resize-none"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="heroButtonText">Button Text</Label>
                  <Input 
                    id="heroButtonText" 
                    value={form.hero?.buttonText || ''}
                    onChange={e => handleChange('hero', 'buttonText', e.target.value)}
                    placeholder="Get Started"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="heroButtonUrl">Button URL</Label>
                  <Input 
                    id="heroButtonUrl" 
                    value={form.hero?.buttonUrl || ''}
                    onChange={e => handleChange('hero', 'buttonUrl', e.target.value)}
                    placeholder="/register"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="heroEnabled">Enable Hero Section</Label>
                  <p className="text-sm text-muted-foreground">Show or hide the hero section on homepage</p>
                </div>
                <Switch
                  id="heroEnabled"
                  checked={form.hero?.enabled || true}
                  onCheckedChange={value => handleChange('hero', 'enabled', value)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Social Media Settings */}
        <TabsContent value="social">
          <Card>
            <CardHeader>
              <CardTitle>Social Media Links</CardTitle>
              <CardDescription>
                Connect your social media accounts for sharing and profile links
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                      <Twitter size={18} className="text-blue-500" />
                    </div>
                    <Label htmlFor="twitter">Twitter/X Profile</Label>
                  </div>
                  <Input 
                    id="twitter" 
                    value={form.social?.twitter || ''}
                    onChange={e => handleChange('social', 'twitter', e.target.value)}
                    placeholder="https://twitter.com/yourusername"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                      <Facebook size={18} className="text-blue-600" />
                    </div>
                    <Label htmlFor="facebook">Facebook Page</Label>
                  </div>
                  <Input 
                    id="facebook" 
                    value={form.social?.facebook || ''}
                    onChange={e => handleChange('social', 'facebook', e.target.value)}
                    placeholder="https://facebook.com/yourpage"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-pink-100 flex items-center justify-center">
                      <Instagram size={18} className="text-pink-600" />
                    </div>
                    <Label htmlFor="instagram">Instagram Profile</Label>
                  </div>
                  <Input 
                    id="instagram" 
                    value={form.social?.instagram || ''}
                    onChange={e => handleChange('social', 'instagram', e.target.value)}
                    placeholder="https://instagram.com/yourusername"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                      <Linkedin size={18} className="text-blue-700" />
                    </div>
                    <Label htmlFor="linkedin">LinkedIn Profile</Label>
                  </div>
                  <Input 
                    id="linkedin" 
                    value={form.social?.linkedin || ''}
                    onChange={e => handleChange('social', 'linkedin', e.target.value)}
                    placeholder="https://linkedin.com/company/yourcompany"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center">
                      <Youtube size={18} className="text-red-600" />
                    </div>
                    <Label htmlFor="youtube">YouTube Channel</Label>
                  </div>
                  <Input 
                    id="youtube" 
                    value={form.social?.youtube || ''}
                    onChange={e => handleChange('social', 'youtube', e.target.value)}
                    placeholder="https://youtube.com/c/yourchannel"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="socialEnabled">Enable Social Media Links</Label>
                  <p className="text-sm text-muted-foreground">Show social media links in footer and sharing dialogs</p>
                </div>
                <Switch
                  id="socialEnabled"
                  checked={form.social?.enabled || true}
                  onCheckedChange={value => handleChange('social', 'enabled', value)}
                />
              </div>
              <div className="pt-4 border-t">
                <div className="flex items-center p-4 border rounded-md bg-blue-50 text-blue-800">
                  <AlertCircle size={18} className="mr-2 flex-shrink-0" />
                  <p className="text-sm">
                    Social media links will be displayed in the site footer and on sharing dialogs.
                    Leave a field empty to hide that social media link.
                  </p>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={saveSettings} className="gap-2">
                <Save size={16} /> Save Social Settings
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Footer Settings */}
        <TabsContent value="footer">
          <Card>
            <CardHeader>
              <CardTitle>Footer Configuration</CardTitle>
              <CardDescription>
                Configure your website's footer content and links
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="footerText">Footer Copyright Text</Label>
                <Input 
                  id="footerText" 
                  value={form.site?.footerText || ''}
                  onChange={e => handleChange('site', 'footerText', e.target.value)}
                />
                <p className="text-xs text-muted-foreground">Use © for the copyright symbol</p>
              </div>
              <Separator className="my-6" />
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">Footer Links</h3>
                  <Button variant="outline" size="sm" onClick={addFooterLink}>
                    Add Link
                  </Button>
                </div>
                <div className="space-y-4">
                  {form.footer?.links?.map((link: any, index: number) => (
                    <div key={index} className="flex items-center gap-2">
                      <Input 
                        value={link.label}
                        onChange={e => handleFooterLinkChange(index, 'label', e.target.value)}
                        placeholder="Link Label"
                        className="flex-1"
                      />
                      <Input 
                        value={link.url}
                        onChange={e => handleFooterLinkChange(index, 'url', e.target.value)}
                        placeholder="URL"
                        className="flex-1"
                      />
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => removeFooterLink(index)}
                        className="text-red-500 hover:text-red-600 hover:bg-red-50 px-3"
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="footerEnabled">Enable Footer</Label>
                  <p className="text-sm text-muted-foreground">Show or hide the footer section</p>
                </div>
                <Switch
                  id="footerEnabled"
                  checked={form.footer?.enabled || true}
                  onCheckedChange={value => handleChange('footer', 'enabled', value)}
                />
              </div>
              <div className="pt-4 border-t">
                <div className="flex items-center p-4 border rounded-md bg-amber-50 text-amber-800">
                  <AlertCircle size={18} className="mr-2 flex-shrink-0" />
                  <p className="text-sm">
                    Footer links will be displayed in columns. For best results, keep the total number of links between 4-12.
                  </p>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={saveSettings} className="gap-2">
                <Save size={16} /> Save Footer Settings
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Pages Settings */}
        <TabsContent value="pages">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Dynamic Pages Management</h2>
                <p className="text-muted-foreground">Manage content for About, Terms, Privacy, Contact, FAQ, and Help pages</p>
              </div>
            </div>

            {/* About Page */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe size={20} />
                  About Us Page
                </CardTitle>
                <CardDescription>Configure the About Us page content and settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="aboutTitle">Page Title</Label>
                    <Input 
                      id="aboutTitle" 
                      value={form.pages?.about?.title || ''}
                      onChange={e => handleNestedChange('pages', 'about', 'title', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="aboutMetaTitle">Meta Title</Label>
                    <Input 
                      id="aboutMetaTitle" 
                      value={form.pages?.about?.metaTitle || ''}
                      onChange={e => handleNestedChange('pages', 'about', 'metaTitle', e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="aboutMetaDescription">Meta Description</Label>
                  <Input 
                    id="aboutMetaDescription" 
                    value={form.pages?.about?.metaDescription || ''}
                    onChange={e => handleNestedChange('pages', 'about', 'metaDescription', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="aboutContent">Page Content</Label>
                  <Textarea 
                    id="aboutContent" 
                    value={form.pages?.about?.content || ''}
                    onChange={e => handleNestedChange('pages', 'about', 'content', e.target.value)}
                    placeholder="Enter the content for the About Us page. You can use HTML tags for formatting."
                    rows={8}
                    className="resize-none"
                  />
                  <p className="text-xs text-muted-foreground">You can use HTML tags like &lt;h1&gt;, &lt;p&gt;, &lt;strong&gt;, &lt;em&gt;, &lt;ul&gt;, &lt;li&gt;, etc.</p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="aboutEnabled">Enable About Page</Label>
                    <p className="text-sm text-muted-foreground">Show or hide the About Us page</p>
                  </div>
                  <Switch
                    id="aboutEnabled"
                    checked={form.pages?.about?.enabled || true}
                    onCheckedChange={value => handleNestedChange('pages', 'about', 'enabled', value)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Terms & Conditions Page */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield size={20} />
                  Terms & Conditions Page
                </CardTitle>
                <CardDescription>Configure the Terms & Conditions page content</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="termsTitle">Page Title</Label>
                    <Input 
                      id="termsTitle" 
                      value={form.pages?.terms?.title || ''}
                      onChange={e => handleNestedChange('pages', 'terms', 'title', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="termsMetaTitle">Meta Title</Label>
                    <Input 
                      id="termsMetaTitle" 
                      value={form.pages?.terms?.metaTitle || ''}
                      onChange={e => handleNestedChange('pages', 'terms', 'metaTitle', e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="termsMetaDescription">Meta Description</Label>
                  <Input 
                    id="termsMetaDescription" 
                    value={form.pages?.terms?.metaDescription || ''}
                    onChange={e => handleNestedChange('pages', 'terms', 'metaDescription', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="termsContent">Page Content</Label>
                  <Textarea 
                    id="termsContent" 
                    value={form.pages?.terms?.content || ''}
                    onChange={e => handleNestedChange('pages', 'terms', 'content', e.target.value)}
                    placeholder="Enter the Terms & Conditions content. You can use HTML tags for formatting."
                    rows={8}
                    className="resize-none"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="termsEnabled">Enable Terms Page</Label>
                    <p className="text-sm text-muted-foreground">Show or hide the Terms & Conditions page</p>
                  </div>
                  <Switch
                    id="termsEnabled"
                    checked={form.pages?.terms?.enabled || true}
                    onCheckedChange={value => handleNestedChange('pages', 'terms', 'enabled', value)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Privacy Policy Page */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock size={20} />
                  Privacy Policy Page
                </CardTitle>
                <CardDescription>Configure the Privacy Policy page content</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="privacyTitle">Page Title</Label>
                    <Input 
                      id="privacyTitle" 
                      value={form.pages?.privacy?.title || ''}
                      onChange={e => handleNestedChange('pages', 'privacy', 'title', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="privacyMetaTitle">Meta Title</Label>
                    <Input 
                      id="privacyMetaTitle" 
                      value={form.pages?.privacy?.metaTitle || ''}
                      onChange={e => handleNestedChange('pages', 'privacy', 'metaTitle', e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="privacyMetaDescription">Meta Description</Label>
                  <Input 
                    id="privacyMetaDescription" 
                    value={form.pages?.privacy?.metaDescription || ''}
                    onChange={e => handleNestedChange('pages', 'privacy', 'metaDescription', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="privacyContent">Page Content</Label>
                  <Textarea 
                    id="privacyContent" 
                    value={form.pages?.privacy?.content || ''}
                    onChange={e => handleNestedChange('pages', 'privacy', 'content', e.target.value)}
                    placeholder="Enter the Privacy Policy content. You can use HTML tags for formatting."
                    rows={8}
                    className="resize-none"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="privacyEnabled">Enable Privacy Page</Label>
                    <p className="text-sm text-muted-foreground">Show or hide the Privacy Policy page</p>
                  </div>
                  <Switch
                    id="privacyEnabled"
                    checked={form.pages?.privacy?.enabled || true}
                    onCheckedChange={value => handleNestedChange('pages', 'privacy', 'enabled', value)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Contact Page */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail size={20} />
                  Contact Us Page
                </CardTitle>
                <CardDescription>Configure the Contact Us page content</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="contactTitle">Page Title</Label>
                    <Input 
                      id="contactTitle" 
                      value={form.pages?.contact?.title || ''}
                      onChange={e => handleNestedChange('pages', 'contact', 'title', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contactMetaTitle">Meta Title</Label>
                    <Input 
                      id="contactMetaTitle" 
                      value={form.pages?.contact?.metaTitle || ''}
                      onChange={e => handleNestedChange('pages', 'contact', 'metaTitle', e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactMetaDescription">Meta Description</Label>
                  <Input 
                    id="contactMetaDescription" 
                    value={form.pages?.contact?.metaDescription || ''}
                    onChange={e => handleNestedChange('pages', 'contact', 'metaDescription', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactContent">Page Content</Label>
                  <Textarea 
                    id="contactContent" 
                    value={form.pages?.contact?.content || ''}
                    onChange={e => handleNestedChange('pages', 'contact', 'content', e.target.value)}
                    placeholder="Enter the Contact Us page content. You can use HTML tags for formatting."
                    rows={8}
                    className="resize-none"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="contactEnabled">Enable Contact Page</Label>
                    <p className="text-sm text-muted-foreground">Show or hide the Contact Us page</p>
                  </div>
                  <Switch
                    id="contactEnabled"
                    checked={form.pages?.contact?.enabled || true}
                    onCheckedChange={value => handleNestedChange('pages', 'contact', 'enabled', value)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* FAQ Page */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle size={20} />
                  FAQ Page
                </CardTitle>
                <CardDescription>Configure the Frequently Asked Questions page content</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="faqTitle">Page Title</Label>
                    <Input 
                      id="faqTitle" 
                      value={form.pages?.faq?.title || ''}
                      onChange={e => handleNestedChange('pages', 'faq', 'title', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="faqMetaTitle">Meta Title</Label>
                    <Input 
                      id="faqMetaTitle" 
                      value={form.pages?.faq?.metaTitle || ''}
                      onChange={e => handleNestedChange('pages', 'faq', 'metaTitle', e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="faqMetaDescription">Meta Description</Label>
                  <Input 
                    id="faqMetaDescription" 
                    value={form.pages?.faq?.metaDescription || ''}
                    onChange={e => handleNestedChange('pages', 'faq', 'metaDescription', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="faqContent">Page Content</Label>
                  <Textarea 
                    id="faqContent" 
                    value={form.pages?.faq?.content || ''}
                    onChange={e => handleNestedChange('pages', 'faq', 'content', e.target.value)}
                    placeholder="Enter the FAQ page content. You can use HTML tags for formatting."
                    rows={8}
                    className="resize-none"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="faqEnabled">Enable FAQ Page</Label>
                    <p className="text-sm text-muted-foreground">Show or hide the FAQ page</p>
                  </div>
                  <Switch
                    id="faqEnabled"
                    checked={form.pages?.faq?.enabled || true}
                    onCheckedChange={value => handleNestedChange('pages', 'faq', 'enabled', value)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Help Page */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserCheck size={20} />
                  Help Center Page
                </CardTitle>
                <CardDescription>Configure the Help Center page content</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="helpTitle">Page Title</Label>
                    <Input 
                      id="helpTitle" 
                      value={form.pages?.help?.title || ''}
                      onChange={e => handleNestedChange('pages', 'help', 'title', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="helpMetaTitle">Meta Title</Label>
                    <Input 
                      id="helpMetaTitle" 
                      value={form.pages?.help?.metaTitle || ''}
                      onChange={e => handleNestedChange('pages', 'help', 'metaTitle', e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="helpMetaDescription">Meta Description</Label>
                  <Input 
                    id="helpMetaDescription" 
                    value={form.pages?.help?.metaDescription || ''}
                    onChange={e => handleNestedChange('pages', 'help', 'metaDescription', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="helpContent">Page Content</Label>
                  <Textarea 
                    id="helpContent" 
                    value={form.pages?.help?.content || ''}
                    onChange={e => handleNestedChange('pages', 'help', 'content', e.target.value)}
                    placeholder="Enter the Help Center page content. You can use HTML tags for formatting."
                    rows={8}
                    className="resize-none"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="helpEnabled">Enable Help Page</Label>
                    <p className="text-sm text-muted-foreground">Show or hide the Help Center page</p>
                  </div>
                  <Switch
                    id="helpEnabled"
                    checked={form.pages?.help?.enabled || true}
                    onCheckedChange={value => handleNestedChange('pages', 'help', 'enabled', value)}
                  />
                </div>
              </CardContent>
            </Card>

            <div className="pt-4 border-t">
              <div className="flex items-center p-4 border rounded-md bg-blue-50 text-blue-800">
                <AlertCircle size={18} className="mr-2 flex-shrink-0" />
                <p className="text-sm">
                  These pages will be accessible at /page/[page-type] (e.g., /page/about, /page/contact, etc.).
                  You can use HTML tags in the content fields for rich formatting.
                </p>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield size={20} />
                Security Settings
              </CardTitle>
              <CardDescription>
                Configure security and authentication settings for your platform
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="loginAttempts">Maximum Failed Login Attempts</Label>
                  <Input 
                    id="loginAttempts" 
                    type="number"
                    min="1"
                    max="10"
                    value={form.security?.loginAttempts || 5}
                    onChange={e => handleChange('security', 'loginAttempts', parseInt(e.target.value) || 1)}
                  />
                  <p className="text-xs text-muted-foreground">Number of attempts before temporary lockout</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
                  <Input 
                    id="sessionTimeout" 
                    type="number"
                    min="5"
                    value={form.security?.sessionTimeout || 60}
                    onChange={e => handleChange('security', 'sessionTimeout', parseInt(e.target.value) || 5)}
                  />
                  <p className="text-xs text-muted-foreground">Time before users are automatically logged out due to inactivity</p>
                </div>
              </div>
              
              <Separator className="my-4" />
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="requireEmailVerification" className="flex items-center gap-2">
                      <UserCheck size={16} />
                      Require Email Verification
                    </Label>
                    <p className="text-sm text-muted-foreground">Users must verify email before full access</p>
                  </div>
                  <Switch
                    id="requireEmailVerification"
                    checked={form.security?.requireEmailVerification || true}
                    onCheckedChange={value => handleChange('security', 'requireEmailVerification', value)}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="allowPasswordReset" className="flex items-center gap-2">
                      <Key size={16} />
                      Allow Password Reset
                    </Label>
                    <p className="text-sm text-muted-foreground">Enable "Forgot Password" functionality</p>
                  </div>
                  <Switch
                    id="allowPasswordReset"
                    checked={form.security?.allowPasswordReset || true}
                    onCheckedChange={value => handleChange('security', 'allowPasswordReset', value)}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="twoFactorAuth" className="flex items-center gap-2">
                      <Lock size={16} />
                      Two-Factor Authentication
                    </Label>
                    <p className="text-sm text-muted-foreground">Require 2FA for all admin users</p>
                  </div>
                  <Switch
                    id="twoFactorAuth"
                    checked={form.security?.twoFactorAuth || false}
                    onCheckedChange={value => handleChange('security', 'twoFactorAuth', value)}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="enableRegistration" className="flex items-center gap-2">
                      <UserCheck size={16} />
                      Enable User Registration
                    </Label>
                    <p className="text-sm text-muted-foreground">Allow new users to register accounts</p>
                  </div>
                  <Switch
                    id="enableRegistration"
                    checked={form.security?.enableRegistration || true}
                    onCheckedChange={value => handleChange('security', 'enableRegistration', value)}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="enableGuestComments" className="flex items-center gap-2">
                      <UserCheck size={16} />
                      Allow Guest Comments
                    </Label>
                    <p className="text-sm text-muted-foreground">Allow non-registered users to post comments</p>
                  </div>
                  <Switch
                    id="enableGuestComments"
                    checked={form.security?.enableGuestComments || false}
                    onCheckedChange={value => handleChange('security', 'enableGuestComments', value)}
                  />
                </div>
              </div>
              
              <div className="pt-4 border-t">
                <div className="flex items-center p-4 border rounded-md bg-red-50 text-red-800">
                  <AlertCircle size={18} className="mr-2 flex-shrink-0" />
                  <p className="text-sm">
                    Changing security settings affects all users. Consider notifying users before making significant changes.
                  </p>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={saveSettings} className="gap-2">
                <Save size={16} /> Save Security Settings
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminSettings;

