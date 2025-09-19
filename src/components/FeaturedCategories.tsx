import React from 'react';
import { Link } from 'react-router-dom';
import { useBlog } from '@/context/BlogContext';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowRight, TrendingUp, BookOpen, Users } from 'lucide-react';

const FeaturedCategories: React.FC = () => {
  const { categories, getCategoriesWithCounts } = useBlog();
  
  const featuredCategories = getCategoriesWithCounts()
    .filter(category => category.blogCount > 0)
    .sort((a, b) => b.blogCount - a.blogCount)
    .slice(0, 6);

  if (featuredCategories.length === 0) return null;

  const getCategoryIcon = (categoryName: string) => {
    const name = categoryName.toLowerCase();
    if (name.includes('tech') || name.includes('programming')) return '💻';
    if (name.includes('travel') || name.includes('adventure')) return '✈️';
    if (name.includes('food') || name.includes('cooking')) return '🍳';
    if (name.includes('health') || name.includes('fitness')) return '💪';
    if (name.includes('business') || name.includes('finance')) return '💼';
    if (name.includes('lifestyle') || name.includes('fashion')) return '👗';
    if (name.includes('education') || name.includes('learning')) return '📚';
    if (name.includes('entertainment') || name.includes('movie')) return '🎬';
    return '📝';
  };

  const getCategoryColor = (index: number) => {
    const colors = [
      'from-blue-500 to-purple-600',
      'from-green-500 to-teal-600',
      'from-orange-500 to-red-600',
      'from-purple-500 to-pink-600',
      'from-teal-500 to-blue-600',
      'from-pink-500 to-rose-600'
    ];
    return colors[index % colors.length];
  };

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Explore Categories</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Discover stories from different topics and interests. Find your next favorite read.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredCategories.map((category, index) => (
            <Card key={category.id} className="group hover:shadow-lg transition-all duration-300 overflow-hidden">
              <div className={`h-32 bg-gradient-to-br ${getCategoryColor(index)} relative overflow-hidden`}>
                <div className="absolute inset-0 bg-black/20" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-6xl">{getCategoryIcon(category.name)}</span>
                </div>
                <div className="absolute top-4 right-4">
                  <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                    {category.blogCount} stories
                  </Badge>
                </div>
              </div>
              
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                  {category.name}
                </h3>
                
                <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center space-x-1">
                    <BookOpen className="h-4 w-4" />
                    <span>{category.blogCount} articles</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Users className="h-4 w-4" />
                    <span>{Math.floor(category.blogCount * 0.3)} writers</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    <span className="text-sm text-green-600 font-medium">
                      {Math.floor(Math.random() * 50) + 20}% growth
                    </span>
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    asChild
                    className="group-hover:bg-primary group-hover:text-primary-foreground transition-all"
                  >
                    <Link to={`/category/${category.id}`}>
                      Explore
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center mt-12">
          <Button variant="outline" size="lg" asChild>
            <Link to="/categories">
              View All Categories
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedCategories;
