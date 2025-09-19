import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { notificationService } from '@/services/api';
import { RefreshCw, CheckCircle } from 'lucide-react';

type UINotification = {
  _id: string;
  title: string;
  message: string;
  type: string;
  createdAt: string;
  isRead?: boolean;
};

const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<UINotification[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit] = useState(10);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await notificationService.getUserNotificationsPaginated({ page, limit });
      setNotifications(res?.data || []);
      setTotal(res?.total || 0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [page]);

  const markAll = async () => {
    await notificationService.markAllAsRead();
    fetchData();
  };

  const getTypeBadge = (type: string) => {
    const map: Record<string, string> = {
      success: 'bg-green-100 text-green-800',
      warning: 'bg-yellow-100 text-yellow-800',
      error: 'bg-red-100 text-red-800',
      info: 'bg-blue-100 text-blue-800'
    };
    const cls = map[type] || map.info;
    return <Badge className={cls}>{type}</Badge>;
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Notifications</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchData} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button variant="outline" onClick={markAll}>
            <CheckCircle className="mr-2 h-4 w-4" />
            Mark all as read
          </Button>
        </div>
      </div>

      <div className="grid gap-4">
        {notifications.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-muted-foreground">
              No notifications
            </CardContent>
          </Card>
        ) : (
          notifications.map((n) => (
            <Card key={n._id} className={n.isRead ? '' : 'border-primary/40'}>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  {getTypeBadge(n.type)}
                  {n.title || n.type}
                </CardTitle>
                <div className="text-xs text-muted-foreground">{new Date(n.createdAt).toLocaleString()}</div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{n.message}</p>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Pagination controls */}
      {total > limit && (
        <div className="mt-6 flex items-center justify-between text-sm text-muted-foreground">
          <div>
            Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page === 1 || loading} onClick={() => setPage((p) => Math.max(1, p - 1))}>
              Prev
            </Button>
            <Button variant="outline" size="sm" disabled={page * limit >= total || loading} onClick={() => setPage((p) => p + 1)}>
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;


