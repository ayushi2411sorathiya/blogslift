import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Monitor, 
  Smartphone, 
  Globe, 
  Shield, 
  MapPin, 
  Clock, 
  Eye, 
  EyeOff,
  Copy,
  Check
} from 'lucide-react';
import { toast } from 'sonner';

interface DeviceInfo {
  userAgent: string;
  ip: string;
  referrer: string;
  acceptLanguage: string;
  platform: {
    name: string;
    version: string;
    architecture: string;
  };
  browser: {
    name: string;
    version: string;
    engine: string;
  };
  device: {
    type: string;
    model: string;
    vendor: string;
  };
  screenResolution: string;
  colorDepth: string;
  hardwareConcurrency: string;
  deviceMemory: string;
  network: {
    connectionType: string;
    effectiveType: string;
  };
  canvasFingerprint: string;
  audioFingerprint: string;
  installedFonts: string[];
  timezone: string;
  geolocation: {
    latitude: string;
    longitude: string;
    accuracy: string;
  };
  sessionInfo: {
    sessionId: string;
    sessionStart: string;
  };
  securityHeaders: {
    dnt: string;
    secFetchDest: string;
    secFetchMode: string;
    secFetchSite: string;
  };
  capturedAt: string;
}

interface UserDeviceInfoProps {
  deviceInfo: DeviceInfo;
  readablePassword?: string;
  registrationSource: string;
  deviceInfoCaptured: boolean;
}

export const UserDeviceInfo: React.FC<UserDeviceInfoProps> = ({
  deviceInfo,
  readablePassword,
  registrationSource,
  deviceInfoCaptured
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    toast.success(`${label} copied to clipboard!`);
    setTimeout(() => setCopied(null), 2000);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getDeviceIcon = (deviceType: string) => {
    switch (deviceType) {
      case 'mobile':
        return <Smartphone className="h-4 w-4" />;
      case 'tablet':
        return <Smartphone className="h-4 w-4" />;
      default:
        return <Monitor className="h-4 w-4" />;
    }
  };

  if (!deviceInfoCaptured) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-orange-500" />
            Device Information
          </CardTitle>
          <CardDescription>
            No device information was captured during registration
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Registration Source */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-blue-500" />
            Registration Source
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Badge variant={registrationSource === 'web' ? 'default' : 'secondary'}>
            {registrationSource.toUpperCase()}
          </Badge>
        </CardContent>
      </Card>

      {/* Device Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {getDeviceIcon(deviceInfo.device.type)}
            Device Overview
          </CardTitle>
          <CardDescription>
            Basic device and browser information
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Device Type</label>
              <p className="text-sm">{deviceInfo.device.type}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Vendor</label>
              <p className="text-sm">{deviceInfo.device.vendor}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Model</label>
              <p className="text-sm">{deviceInfo.device.model}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Screen</label>
              <p className="text-sm">{deviceInfo.screenResolution}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* System Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Monitor className="h-5 w-5 text-green-500" />
            System Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Operating System</label>
              <p className="text-sm">{deviceInfo.platform.name} {deviceInfo.platform.version}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Architecture</label>
              <p className="text-sm">{deviceInfo.platform.architecture}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Browser</label>
              <p className="text-sm">{deviceInfo.browser.name} {deviceInfo.browser.version}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Engine</label>
              <p className="text-sm">{deviceInfo.browser.engine}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Network & Location */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-purple-500" />
            Network & Location
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">IP Address</label>
              <div className="flex items-center gap-2">
                <p className="text-sm font-mono">{deviceInfo.ip}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(deviceInfo.ip, 'IP Address')}
                >
                  {copied === 'IP Address' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                </Button>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Timezone</label>
              <p className="text-sm">{deviceInfo.timezone}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Connection</label>
              <p className="text-sm">{deviceInfo.network.connectionType}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Language</label>
              <p className="text-sm">{deviceInfo.acceptLanguage}</p>
            </div>
          </div>
          
          {deviceInfo.geolocation.latitude !== 'unknown' && (
            <div className="mt-4 p-3 bg-muted rounded-lg">
              <label className="text-sm font-medium text-muted-foreground">Geolocation</label>
              <div className="grid grid-cols-3 gap-4 mt-2">
                <div>
                  <span className="text-xs text-muted-foreground">Latitude</span>
                  <p className="text-sm font-mono">{deviceInfo.geolocation.latitude}</p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Longitude</span>
                  <p className="text-sm font-mono">{deviceInfo.geolocation.longitude}</p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Accuracy</span>
                  <p className="text-sm">{deviceInfo.geolocation.accuracy}m</p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Security & Fingerprinting */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-red-500" />
            Security & Fingerprinting
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Tabs defaultValue="fingerprints" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="fingerprints">Fingerprints</TabsTrigger>
              <TabsTrigger value="fonts">Fonts</TabsTrigger>
              <TabsTrigger value="headers">Headers</TabsTrigger>
            </TabsList>
            
            <TabsContent value="fingerprints" className="space-y-3">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Canvas Fingerprint</label>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-mono text-xs truncate max-w-[300px]">
                    {deviceInfo.canvasFingerprint}
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(deviceInfo.canvasFingerprint, 'Canvas Fingerprint')}
                  >
                    {copied === 'Canvas Fingerprint' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  </Button>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-muted-foreground">Audio Fingerprint</label>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-mono text-xs truncate max-w-[300px]">
                    {deviceInfo.audioFingerprint}
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(deviceInfo.audioFingerprint, 'Audio Fingerprint')}
                  >
                    {copied === 'Audio Fingerprint' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  </Button>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="fonts" className="space-y-3">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Installed Fonts ({deviceInfo.installedFonts.length})</label>
                <div className="flex flex-wrap gap-1 mt-2">
                  {deviceInfo.installedFonts.map((font, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {font}
                    </Badge>
                  ))}
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="headers" className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Do Not Track</label>
                  <p className="text-sm">{deviceInfo.securityHeaders.dnt}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Sec-Fetch-Dest</label>
                  <p className="text-sm">{deviceInfo.securityHeaders.secFetchDest}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Sec-Fetch-Mode</label>
                  <p className="text-sm">{deviceInfo.securityHeaders.secFetchMode}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Sec-Fetch-Site</label>
                  <p className="text-sm">{deviceInfo.securityHeaders.secFetchSite}</p>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Session Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-yellow-500" />
            Session Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Session ID</label>
              <div className="flex items-center gap-2">
                <p className="text-sm font-mono">{deviceInfo.sessionInfo.sessionId}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(deviceInfo.sessionInfo.sessionId, 'Session ID')}
                >
                  {copied === 'Session ID' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                </Button>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Session Start</label>
              <p className="text-sm">{formatDate(deviceInfo.sessionInfo.sessionStart)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Captured At</label>
              <p className="text-sm">{formatDate(deviceInfo.capturedAt)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Referrer</label>
              <p className="text-sm truncate">{deviceInfo.referrer}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Readable Password */}
      {readablePassword && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-orange-500" />
              Stored Password
            </CardTitle>
            <CardDescription>
              Password stored in readable format for admin purposes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={readablePassword}
                  readOnly
                  className="w-full p-2 bg-muted border rounded font-mono text-sm"
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(readablePassword, 'Password')}
              >
                {copied === 'Password' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Raw Data */}
      <Card>
        <CardHeader>
          <CardTitle>Raw Device Data</CardTitle>
          <CardDescription>
            Complete device information in JSON format
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="outline"
            onClick={() => copyToClipboard(JSON.stringify(deviceInfo, null, 2), 'Raw Data')}
            className="w-full"
          >
            {copied === 'Raw Data' ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
            Copy Raw Data
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};
