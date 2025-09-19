
import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useBlog } from '@/context/BlogContext';

interface CategorySelectProps {
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
}

const CategorySelect: React.FC<CategorySelectProps> = ({ 
  value, 
  onValueChange, 
  placeholder = "Select a category" 
}) => {
  const { categories } = useBlog();

  console.log('CategorySelect - categories:', categories);
  console.log('CategorySelect - value:', value);

  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {categories && categories.length > 0 ? (
          categories.map((category) => (
            <SelectItem key={category._id} value={category.id}>
              {category.name}
            </SelectItem>
          ))
        ) : (
          <SelectItem value="" disabled>
            No categories available
          </SelectItem>
        )}
      </SelectContent>
    </Select>
  );
};

export default CategorySelect;
