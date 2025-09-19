
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LogOut } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ebookService } from '@/services/api';
import { toast } from 'sonner';
import { useSettings } from '@/context/SettingsContext';
import NotificationBell from '../NotificationBell';

type AdminHeaderProps = {
  onToggleSidebar?: () => void;
};

const AdminHeader = ({ onToggleSidebar }: AdminHeaderProps) => {
  const { user, logout } = useAuth();
  const [pendingRequests, setPendingRequests] = useState(0);
  const { settings } = useSettings();
  const logoUrl = settings?.site?.logo?.light || 'https://placehold.co/200x60/white/000?text=BlogHub';

  useEffect(() => {
    const fetchPendingRequests = async () => {
      try {
        // Get all ebooks and their buy requests
        const ebooks = await ebookService.getAll({ status: 'approved' });
        let totalPending = 0;
        
        for (const ebook of ebooks.data || []) {
          const requests = await ebookService.getBuyRequests(ebook._id);
          totalPending += requests.filter((req: any) => req.status === 'pending').length;
        }
        
        setPendingRequests(totalPending);
      } catch (error) {
        console.error('Error fetching pending requests:', error);
      }
    };

    fetchPendingRequests();
    // Refresh every 30 seconds
    const interval = setInterval(fetchPendingRequests, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-4 md:px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3 md:space-x-4">
          <button
            className="md:hidden inline-flex items-center justify-center h-10 w-10 rounded-md border"
            onClick={onToggleSidebar}
            aria-label="Toggle sidebar"
          >
            <span className="block w-5 h-0.5 bg-current mb-1"></span>
            <span className="block w-5 h-0.5 bg-current mb-1"></span>
            <span className="block w-5 h-0.5 bg-current"></span>
          </button>
          {/* <img src={logoUrl} alt="Logo" className="h-8 w-auto" /> */}
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Notification Bell */}
          <NotificationBell />
          
          {/* User Menu */}
          <div className="flex items-center space-x-3">
            <Avatar className="h-8 w-8">
              <AvatarImage src={user?.profileImage} alt={user?.name} />
              <AvatarFallback>{user?.name?.substring(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="hidden md:block">
              <p className="text-sm font-medium text-gray-900 dark:text-white">{user?.name}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Admin</p>
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
