import React from 'react';
import { useSettings } from '@/context/SettingsContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { imageUtils } from '@/utils/imageUtils';
import {
  Settings,
  Globe,
  Palette,
  Shield,
  Users,
  MessageSquare,
  Share2,
  FileText,
  Eye,
  Edit,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';

interface DynamicSettingsDashboardProps {
  onEditSettings: () => void;
}

const DynamicSettingsDashboard: React.FC<DynamicSettingsDashboardProps> = ({ onEditSettings }) => {
  const { settings, loading } = useSettings();

  if (loading || !settings) {
    return (
      <div className="p-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        <p className="mt-2 text-muted-foreground">Loading settings...</p>
      </div>
    );
  }

  const getStatusBadge = (enabled: boolean) => (
    <Badge variant={enabled ? "default" : "secondary"}>
      {enabled ? (
        <>
          <CheckCircle className="w-3 h-3 mr-1" />
          Enabled
        </>
      ) : (
        <>
          <XCircle className="w-3 h-3 mr-1" />
          Disabled
        </>
      )}
    </Badge>
  );

  const getLogoPreview = (logoPath: string, alt: string) => {
    if (!logoPath) {
      return (
        <div className="w-16 h-12 bg-muted rounded flex items-center justify-center text-xs text-muted-foreground">
          No Logo
        </div>
      );
    }
    return (
      <img 
        src={imageUtils.getSettingsImageUrl(logoPath)} 
        alt={alt}
        className="w-16 h-12 object-contain border rounded"
        onError={(e) => {
          (e.target as HTMLImageElement).src = '/placeholder.svg';
        }}
      />
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings Dashboard</h1>
          <p className="text-muted-foreground">Overview of all platform settings</p>
        </div>
        <Button onClick={onEditSettings} className="gap-2">
          <Edit size={16} />
          Edit Settings
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Site Information */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Globe size={16} />
              Site Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm font-medium">Site Title</p>
              <p className="text-sm text-muted-foreground">{settings.site?.title || 'Not set'}</p>
            </div>
            <div>
              <p className="text-sm font-medium">Description</p>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {settings.site?.description || 'Not set'}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium">Contact Email</p>
              <p className="text-sm text-muted-foreground">{settings.site?.contactEmail || 'Not set'}</p>
            </div>
          </CardContent>
        </Card>

        {/* Logos & Branding */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Eye size={16} />
              Logos & Branding
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm font-medium">Light Logo</p>
              {getLogoPreview(settings.site?.logo?.light, 'Light Logo')}
            </div>
            <div>
              <p className="text-sm font-medium">Dark Logo</p>
              {getLogoPreview(settings.site?.logo?.dark, 'Dark Logo')}
            </div>
            <div>
              <p className="text-sm font-medium">Favicon</p>
              {getLogoPreview(settings.site?.favicon, 'Favicon')}
            </div>
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Palette size={16} />
              Appearance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm font-medium">Theme</p>
              <Badge variant="outline">{settings.appearance?.theme || 'light'}</Badge>
            </div>
            <div>
              <p className="text-sm font-medium">Primary Color</p>
              <div className="flex items-center gap-2">
                <div 
                  className="w-4 h-4 rounded border" 
                  style={{ backgroundColor: settings.appearance?.primaryColor || '#9b87f5' }}
                />
                <span className="text-sm text-muted-foreground">
                  {settings.appearance?.primaryColor || '#9b87f5'}
                </span>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium">Featured Slides</p>
              <p className="text-sm text-muted-foreground">
                {settings.appearance?.featuredSlidesCount || 3} slides
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Shield size={16} />
              Security
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm font-medium">Login Attempts</p>
              <p className="text-sm text-muted-foreground">
                {settings.security?.loginAttempts || 5} attempts
              </p>
            </div>
            <div>
              <p className="text-sm font-medium">Session Timeout</p>
              <p className="text-sm text-muted-foreground">
                {settings.security?.sessionTimeout || 60} minutes
              </p>
            </div>
            <div>
              <p className="text-sm font-medium">Registration</p>
              {getStatusBadge(settings.security?.enableRegistration || true)}
            </div>
            <div>
              <p className="text-sm font-medium">Password Reset</p>
              {getStatusBadge(settings.security?.allowPasswordReset || true)}
            </div>
            <div>
              <p className="text-sm font-medium">Email Verification</p>
              {getStatusBadge(settings.security?.requireEmailVerification || true)}
            </div>
            <div>
              <p className="text-sm font-medium">2FA</p>
              {getStatusBadge(settings.security?.twoFactorAuth || false)}
            </div>
          </CardContent>
        </Card>

        {/* Features */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Settings size={16} />
              Features
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm font-medium">Comments</p>
              {getStatusBadge(settings.appearance?.enableComments || true)}
            </div>
            <div>
              <p className="text-sm font-medium">Likes</p>
              {getStatusBadge(settings.appearance?.enableLikes || true)}
            </div>
            <div>
              <p className="text-sm font-medium">Sharing</p>
              {getStatusBadge(settings.appearance?.enableSharing || true)}
            </div>
            <div>
              <p className="text-sm font-medium">Ebooks</p>
              {getStatusBadge(settings.features?.enableEbooks || true)}
            </div>
            <div>
              <p className="text-sm font-medium">Coins</p>
              {getStatusBadge(settings.features?.enableCoins || true)}
            </div>
            <div>
              <p className="text-sm font-medium">Ads</p>
              {getStatusBadge(settings.features?.enableAds || true)}
            </div>
          </CardContent>
        </Card>

        {/* Social Media */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Share2 size={16} />
              Social Media
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm font-medium">Status</p>
              {getStatusBadge(settings.social?.enabled || true)}
            </div>
            <div>
              <p className="text-sm font-medium">Twitter</p>
              <p className="text-sm text-muted-foreground">
                {settings.social?.twitter ? 'Connected' : 'Not connected'}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium">Facebook</p>
              <p className="text-sm text-muted-foreground">
                {settings.social?.facebook ? 'Connected' : 'Not connected'}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium">Instagram</p>
              <p className="text-sm text-muted-foreground">
                {settings.social?.instagram ? 'Connected' : 'Not connected'}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium">LinkedIn</p>
              <p className="text-sm text-muted-foreground">
                {settings.social?.linkedin ? 'Connected' : 'Not connected'}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Hero Section */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <FileText size={16} />
              Hero Section
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm font-medium">Status</p>
              {getStatusBadge(settings.hero?.enabled || true)}
            </div>
            <div>
              <p className="text-sm font-medium">Title</p>
              <p className="text-sm text-muted-foreground line-clamp-1">
                {settings.hero?.title || 'Not set'}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium">Button Text</p>
              <p className="text-sm text-muted-foreground">
                {settings.hero?.buttonText || 'Not set'}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users size={16} />
              Footer
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm font-medium">Status</p>
              {getStatusBadge(settings.footer?.enabled || true)}
            </div>
            <div>
              <p className="text-sm font-medium">Links Count</p>
              <p className="text-sm text-muted-foreground">
                {settings.footer?.links?.length || 0} links
              </p>
            </div>
            <div>
              <p className="text-sm font-medium">Columns</p>
              <p className="text-sm text-muted-foreground">
                {settings.footer?.columns || 4} columns
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Comments */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <MessageSquare size={16} />
              Comments
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm font-medium">Guest Comments</p>
              {getStatusBadge(settings.security?.enableGuestComments || false)}
            </div>
            <div>
              <p className="text-sm font-medium">Comments Enabled</p>
              {getStatusBadge(settings.appearance?.enableComments || true)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Common settings you might want to adjust
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={onEditSettings}>
              <Edit size={14} className="mr-2" />
              Edit All Settings
            </Button>
            <Button variant="outline" size="sm" onClick={onEditSettings}>
              <Shield size={14} className="mr-2" />
              Security Settings
            </Button>
            <Button variant="outline" size="sm" onClick={onEditSettings}>
              <Palette size={14} className="mr-2" />
              Appearance
            </Button>
            <Button variant="outline" size="sm" onClick={onEditSettings}>
              <Globe size={14} className="mr-2" />
              Site Info
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DynamicSettingsDashboard; 