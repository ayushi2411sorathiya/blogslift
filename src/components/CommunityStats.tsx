import React, { useState, useEffect } from 'react';
import { useBlog } from '@/context/BlogContext';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Users, 
  BookOpen, 
  Heart, 
  Eye, 
  MessageCircle, 
  TrendingUp, 
  Award, 
  Star,
  Calendar,
  Target
} from 'lucide-react';

const CommunityStats: React.FC = () => {
  const { blogs, categories } = useBlog();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalViews: 0,
    totalLikes: 0,
    totalComments: 0,
    averageRating: 0,
    topContributor: '',
    monthlyGrowth: 0
  });

  useEffect(() => {
    // Simulate fetching community stats
    const fetchStats = async () => {
      // In a real app, this would come from an API
      const mockStats = {
        totalUsers: Math.floor(Math.random() * 5000) + 1000,
        totalViews: Math.floor(Math.random() * 100000) + 50000,
        totalLikes: Math.floor(Math.random() * 15000) + 8000,
        totalComments: Math.floor(Math.random() * 8000) + 4000,
        averageRating: (Math.random() * 2 + 3).toFixed(1), // 3.0 to 5.0
        topContributor: 'Sarah Johnson',
        monthlyGrowth: Math.floor(Math.random() * 40) + 15
      };
      
      // setStats(mockStats);
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers.toLocaleString(),
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50 dark:bg-blue-950',
      description: 'Active community members'
    },
    {
      title: 'Total Views',
      value: stats.totalViews.toLocaleString(),
      icon: Eye,
      color: 'text-green-600',
      bgColor: 'bg-green-50 dark:bg-green-950',
      description: 'Content views this month'
    },
    {
      title: 'Total Likes',
      value: stats.totalLikes.toLocaleString(),
      icon: Heart,
      color: 'text-red-600',
      bgColor: 'bg-red-50 dark:bg-red-950',
      description: 'Likes received'
    },
    {
      title: 'Total Comments',
      value: stats.totalComments.toLocaleString(),
      icon: MessageCircle,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50 dark:bg-purple-950',
      description: 'Community interactions'
    }
  ];

  const achievements = [
    {
      title: 'Top Contributor',
      description: stats.topContributor,
      icon: Award,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50 dark:bg-yellow-950'
    },
    {
      title: 'Community Rating',
      description: `${stats.averageRating}/5.0`,
      icon: Star,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50 dark:bg-orange-950'
    },
    {
      title: 'Monthly Growth',
      description: `+${stats.monthlyGrowth}%`,
      icon: TrendingUp,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50 dark:bg-emerald-950'
    }
  ];

  const recentMilestones = [
    {
      title: '1000th User Joined',
      date: '2 days ago',
      icon: Users,
      color: 'text-blue-500'
    },
    {
      title: '500th Blog Published',
      date: '1 week ago',
      icon: BookOpen,
      color: 'text-green-500'
    },
    {
      title: '10,000th Like',
      date: '2 weeks ago',
      icon: Heart,
      color: 'text-red-500'
    }
  ];

  return (
    <section className="py-16 bg-gradient-to-br from-muted/50 to-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Community Statistics</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            See how our community is growing and thriving together
          </p>
        </div>

        {/* Main Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {statCards.map((stat, index) => (
            <Card key={index} className="text-center hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6">
                <div className={`w-16 h-16 mx-auto mb-4 rounded-full ${stat.bgColor} flex items-center justify-center`}>
                  <stat.icon className={`h-8 w-8 ${stat.color}`} />
                </div>
                <h3 className="text-2xl font-bold mb-2">{stat.value}</h3>
                <p className="text-sm font-medium text-muted-foreground mb-1">{stat.title}</p>
                <p className="text-xs text-muted-foreground">{stat.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Achievements and Milestones */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Achievements */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-xl font-semibold mb-4 flex items-center">
                <Award className="h-5 w-5 mr-2 text-yellow-600" />
                Community Achievements
              </h3>
              <div className="space-y-4">
                {achievements.map((achievement, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-full ${achievement.bgColor} flex items-center justify-center`}>
                      <achievement.icon className={`h-5 w-5 ${achievement.color}`} />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{achievement.title}</p>
                      <p className="text-sm text-muted-foreground">{achievement.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Milestones */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-xl font-semibold mb-4 flex items-center">
                <Target className="h-5 w-5 mr-2 text-blue-600" />
                Recent Milestones
              </h3>
              <div className="space-y-4">
                {recentMilestones.map((milestone, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-full bg-muted flex items-center justify-center`}>
                      <milestone.icon className={`h-5 w-5 ${milestone.color}`} />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{milestone.title}</p>
                      <p className="text-sm text-muted-foreground">{milestone.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Content Overview */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <h3 className="text-xl font-semibold mb-4 flex items-center">
              <BookOpen className="h-5 w-5 mr-2 text-green-600" />
              Content Overview
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">{blogs.length}</div>
                <p className="text-sm text-muted-foreground">Total Stories</p>
                <div className="flex items-center justify-center mt-2">
                  <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                  <span className="text-xs text-green-600">+12% this month</span>
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">{categories.length}</div>
                <p className="text-sm text-muted-foreground">Categories</p>
                <div className="flex items-center justify-center mt-2">
                  <Calendar className="h-4 w-4 text-blue-500 mr-1" />
                  <span className="text-xs text-blue-600">Updated weekly</span>
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">24/7</div>
                <p className="text-sm text-muted-foreground">Active Community</p>
                <div className="flex items-center justify-center mt-2">
                  <Users className="h-4 w-4 text-purple-500 mr-1" />
                  <span className="text-xs text-purple-600">Global reach</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Call to Action */}
        <div className="text-center">
          <Button size="lg" className="mr-4">
            Join Our Community
          </Button>
          <Button variant="outline" size="lg">
            View Leaderboard
          </Button>
        </div>
      </div>
    </section>
  );
};

export default CommunityStats;
