import React, { useState, useEffect } from 'react';
import { Bell, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { notificationService } from '@/services/api';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface Notification {
  _id: string;
  title: string;
  message: string;
  type: string;
  createdAt: string;
  readBy: string[];
  isRead?: boolean;
  userId?: string;
  adminId?: string;
  targetAudience?: string;
  targetUsers?: string[];
}

const NotificationBell: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setIsLoading(true);
      const [data, unreadCountData] = await Promise.all([
        notificationService.getUserNotifications(),
        notificationService.getUnreadCount()
      ]);
      setNotifications(data || []);
      setUnreadCount(unreadCountData?.count || 0);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      toast.error('Failed to load notifications');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await notificationService.markAsRead(notificationId);
      fetchNotifications();
    } catch (error) {
      console.error('Error marking notification as read:', error);
      toast.error('Failed to mark notification as read');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      fetchNotifications();
      toast.success('All notifications marked as read');
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      toast.error('Failed to mark all notifications as read');
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'success':
      case 'ebook_approved':
      case 'ebook_purchase_approved':
      case 'withdrawal_approved':
      case 'coins_granted':
        return 'text-green-600';
      case 'warning':
      case 'ebook_purchase_request':
      case 'withdrawal_request':
        return 'text-yellow-600';
      case 'error':
      case 'ebook_rejected':
      case 'ebook_purchase_rejected':
      case 'withdrawal_rejected':
        return 'text-red-600';
      case 'info':
      case 'user_registered':
      case 'ebook_created':
      case 'blog_created':
      case 'comment_added':
      case 'quiz_completed':
      default:
        return 'text-blue-600';
    }
  };

  const getTypeTitle = (type: string) => {
    switch (type) {
      case 'user_registered': return 'New User Registration';
      case 'ebook_created': return 'New Ebook Created';
      case 'ebook_approved': return 'Ebook Approved';
      case 'ebook_rejected': return 'Ebook Rejected';
      case 'ebook_purchase_request': return 'Ebook Purchase Request';
      case 'ebook_purchase_approved': return 'Purchase Approved';
      case 'ebook_purchase_rejected': return 'Purchase Rejected';
      case 'coins_granted': return 'Coins Granted';
      case 'coins_deducted': return 'Coins Deducted';
      case 'blog_created': return 'New Blog Post';
      case 'comment_added': return 'New Comment';
      case 'quiz_completed': return 'Quiz Completed';
      case 'withdrawal_request': return 'Withdrawal Request';
      case 'withdrawal_approved': return 'Withdrawal Approved';
      case 'withdrawal_rejected': return 'Withdrawal Rejected';
      default: return type.charAt(0).toUpperCase() + type.slice(1).replace(/_/g, ' ');
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="relative hover:bg-transparent hover:text-current focus-visible:ring-0">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-medium">Notifications</h4>
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={fetchNotifications}
              disabled={isLoading}
              className="p-1 h-6 w-6"
            >
              <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
            {unreadCount > 0 && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleMarkAllAsRead}
                className="text-xs"
              >
                Mark all as read
              </Button>
            )}
          </div>
        </div>
        
        <ScrollArea className="h-64">
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mx-auto mb-2"></div>
              <p className="text-sm text-muted-foreground">Loading notifications...</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-8">
              <Bell className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No notifications</p>
            </div>
          ) : (
            <div className="space-y-2">
              {notifications.map((notification) => {
                const isRead = notification.isRead || false;
                return (
                  <div 
                    key={notification._id} 
                    className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                      isRead ? 'bg-muted/50' : 'bg-background hover:bg-muted'
                    }`}
                    onClick={() => !isRead && handleMarkAsRead(notification._id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h5 className={`font-medium text-sm ${getTypeColor(notification.type)}`}>
                            {getTypeTitle(notification.type)}
                          </h5>
                          {!isRead && (
                            <div className="w-2 h-2 bg-primary rounded-full"></div>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mb-2">
                          {notification.message}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(notification.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
        <div className="mt-3 flex justify-end">
          <Button variant="outline" size="sm" onClick={() => { setIsOpen(false); navigate('/notifications'); }}>
            View all
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default NotificationBell; 