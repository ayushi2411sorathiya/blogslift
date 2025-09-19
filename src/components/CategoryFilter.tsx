
import React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useBlog } from '@/context/BlogContext';
import { toast } from 'sonner';

const CategoryFilter: React.FC = () => {
  const { categories, activeCategory, filterBlogsByCategory } = useBlog();
  
  const handleCategoryClick = async (categoryId: string | null) => {
    try {
      await filterBlogsByCategory(categoryId);
    } catch (error) {
      console.error('Error filtering by category:', error);
      toast.error('Failed to filter blogs');
    }
  };
  
  return (
    <div className="w-full mb-6 bg-white dark:bg-card rounded-lg shadow-sm p-2">
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="flex space-x-2 p-1">
          <button
            onClick={() => handleCategoryClick(null)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              activeCategory === null
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary/50 hover:bg-secondary/80'
            }`}
          >
            All
          </button>
          
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => handleCategoryClick(category.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                activeCategory === category.id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary/50 hover:bg-secondary/80'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};

export default CategoryFilter;
