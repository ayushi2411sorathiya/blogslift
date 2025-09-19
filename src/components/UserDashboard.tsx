import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useBlog } from '@/context/BlogContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  BookOpen, 
  FileText, 
  Heart, 
  MessageSquare, 
  Coins, 
  TrendingUp, 
  Plus,
  Eye,
  Edit,
  Settings,
  User
} from 'lucide-react';
import { imageUtils } from '@/utils/imageUtils';

const UserDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { blogs, ebooks } = useBlog();

  if (!user) {
    return null;
  }

  // Calculate user stats
  const userBlogs = blogs.filter(blog => blog.authorId === user.id);
  const userEbooks = ebooks.filter(ebook => ebook.authorId === user.id);
  const publishedBlogs = userBlogs.filter(blog => blog.status === 'published');
  const totalViews = userBlogs.reduce((sum, blog) => sum + (blog.views || 0), 0);
  const totalLikes = userBlogs.reduce((sum, blog) => sum + (blog.likes || 0), 0);

  const stats = [
    {
      title: 'Published Stories',
      value: publishedBlogs.length,
      icon: FileText,
      color: 'text-blue-500',
      bgColor: 'bg-blue-50 dark:bg-blue-950'
    },
    {
      title: 'Total Views',
      value: totalViews.toLocaleString(),
      icon: Eye,
      color: 'text-green-500',
      bgColor: 'bg-green-50 dark:bg-green-950'
    },
    {
      title: 'Total Likes',
      value: totalLikes.toLocaleString(),
      icon: Heart,
      color: 'text-red-500',
      bgColor: 'bg-red-50 dark:bg-red-950'
    },
    {
      title: 'My eBooks',
      value: userEbooks.length,
      icon: BookOpen,
      color: 'text-purple-500',
      bgColor: 'bg-purple-50 dark:bg-purple-950'
    }
  ];

  const quickActions = [
    {
      title: 'Write New Story',
      description: 'Share your thoughts with the community',
      icon: Plus,
      action: () => navigate('/create-blog'),
      variant: 'default' as const
    },
    {
      title: 'Create eBook',
      description: 'Monetize your knowledge',
      icon: BookOpen,
      action: () => navigate('/create-ebook'),
      variant: 'outline' as const
    },
    {
      title: 'View Profile',
      description: 'Manage your account settings',
      icon: User,
      action: () => navigate('/profile'),
      variant: 'outline' as const
    },
    {
      title: 'Browse Stories',
      description: 'Discover amazing content',
      icon: Eye,
      action: () => navigate('/blogs'),
      variant: 'outline' as const
    }
  ];

  return (
    <div className="space-y-6">
      {/* User Header */}
      <div className="flex items-center gap-4 p-6 bg-card rounded-lg border">
        <Avatar className="w-16 h-16">
          <AvatarImage src={user.profileImage ? imageUtils.getImageUrl(user.profileImage) : undefined} alt={user.name || user.email || 'User'} />
          <AvatarFallback className="text-lg font-bold bg-primary text-white">
            {(user.name || user.email || 'U').trim().charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        
        <div className="flex-1">
          <h2 className="text-2xl font-bold">{user.name}</h2>
          <p className="text-muted-foreground">{user.email}</p>
          <div className="flex items-center gap-4 mt-2">
            <div className="flex items-center gap-2">
              <Coins className="h-4 w-4 text-yellow-500" />
              <span className="font-medium">{user.coins || 0} Coins</span>
            </div>
            <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
              {user.role === 'admin' ? 'Admin' : 'User'}
            </Badge>
          </div>
        </div>
        
        {/* <Button onClick={() => navigate('/profile')} variant="outline">
          <Settings className="mr-2 h-4 w-4" />
          Settings
        </Button> */}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-full ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {quickActions.map((action, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer" onClick={action.action}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-full bg-primary/10">
                  <action.icon className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">{action.title}</h3>
                  <p className="text-sm text-muted-foreground">{action.description}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Recent Activity
          </CardTitle>
          <CardDescription>Your latest stories and interactions</CardDescription>
        </CardHeader>
        <CardContent>
          {publishedBlogs.length > 0 ? (
            <div className="space-y-4">
              {publishedBlogs.slice(0, 3).map(blog => (
                <div key={blog.id} className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                  <div className="w-16 h-12 rounded overflow-hidden flex-shrink-0">
                    <img 
                      src={imageUtils.getImageUrl(blog.coverImage)} 
                      alt={blog.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = imageUtils.getPlaceholderUrl(64, 48, 'Blog Cover');
                      }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium truncate">{blog.title}</h4>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>{blog.views || 0} views</span>
                      <span>{blog.likes || 0} likes</span>
                      <span>{new Date(blog.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => navigate(`/blog/${blog.id}`)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => navigate(`/edit-blog/${blog.id}`)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No stories yet</h3>
              <p className="text-muted-foreground mb-4">Start writing to see your activity here</p>
              <Button onClick={() => navigate('/create-blog')}>
                <Plus className="mr-2 h-4 w-4" />
                Write Your First Story
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default UserDashboard; 