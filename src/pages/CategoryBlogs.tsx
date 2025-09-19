
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Layout from '@/components/Layout';
import BlogCard from '@/components/BlogCard';
import { useBlog } from '@/context/BlogContext';
import { Skeleton } from '@/components/ui/skeleton';

const CategoryBlogs = () => {
  const { slug } = useParams<{ slug: string }>();
  const { getBlogsByCategory, categories } = useBlog();
  const [loading, setLoading] = useState(true);
  const [categoryName, setCategoryName] = useState('');
  const [blogs, setBlogs] = useState<any[]>([]);

  useEffect(() => {
    const loadCategoryData = async () => {
      setLoading(true);
      try {
        // Find category name from slug
        const category = categories.find((cat: any) => cat.slug === slug);
        
        if (category) {
          setCategoryName(category.name);
          // Get blogs for this category
          const categoryBlogs = await getBlogsByCategory(category.id);
          setBlogs(Array.isArray(categoryBlogs) ? categoryBlogs : []);
        }
      } catch (error) {
        console.error("Error loading category data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      loadCategoryData();
    }
  }, [slug, categories, getBlogsByCategory]);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">
        {loading ? <Skeleton className="h-10 w-48" /> : `${categoryName} Blogs`}
      </h1>
      
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-64 w-full rounded-lg" />
          ))}
        </div>
      ) : blogs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogs.map((blog) => (
            <BlogCard key={blog._id || blog.id} blog={blog} />
          ))}
        </div>
      ) : (
        <div className="text-center py-10">
          <p className="text-xl text-gray-500">No blogs found in this category.</p>
        </div>
      )}
    </div>
  );
};

export default CategoryBlogs;
