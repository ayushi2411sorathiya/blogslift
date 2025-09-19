import React, { useState, useEffect } from 'react';
import { useBlog } from '@/context/BlogContext';
import { toast } from 'sonner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  FileText,
  BookOpen,
  Tag as TagIcon,
  Loader2
} from 'lucide-react';

const AdminCategories: React.FC = () => {
  const { 
    categories, 
    blogs, 
    ebooks, 
    fetchAllCategories, 
    addCategory, 
    updateCategory, 
    deleteCategory 
  } = useBlog();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('blog');
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDescription, setNewCategoryDescription] = useState('');
  const [editCategory, setEditCategory] = useState<any>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<any>(null);
  
  // Fetch categories on component mount - fixed by removing fetchAllCategories from the dependency array
  useEffect(() => {
    const loadCategories = async () => {
      setIsLoading(true);
      try {
        await fetchAllCategories();
      } catch (error) {
        console.error('Error loading categories:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadCategories();
  }, []); // Empty dependency array to run only once when component mounts
  
  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      toast.error("Category name is required");
      return;
    }
    
    setIsLoading(true);
    try {
      await addCategory({ 
        name: newCategoryName, 
        description: newCategoryDescription 
      });
      setIsAddDialogOpen(false);
      resetForm();
    } catch (error) {
      console.error('Error adding category:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleEditCategory = async () => {
    if (!newCategoryName.trim()) {
      toast.error("Category name is required");
      return;
    }
    
    setIsLoading(true);
    try {
      await updateCategory(editCategory.id, { 
        name: newCategoryName, 
        description: newCategoryDescription 
      });
      setIsEditDialogOpen(false);
      resetForm();
    } catch (error) {
      console.error('Error updating category:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleDeleteCategory = async () => {
    setIsLoading(true);
    try {
      await deleteCategory(categoryToDelete.id);
      setIsDeleteDialogOpen(false);
      setCategoryToDelete(null);
    } catch (error) {
      console.error('Error deleting category:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const openEditDialog = (category: any) => {
    setEditCategory(category);
    setNewCategoryName(category.name);
    setNewCategoryDescription(category.description || '');
    setIsEditDialogOpen(true);
  };
  
  const openDeleteDialog = (category: any) => {
    setCategoryToDelete(category);
    setIsDeleteDialogOpen(true);
  };
  
  const resetForm = () => {
    setNewCategoryName('');
    setNewCategoryDescription('');
    setEditCategory(null);
  };
  
  // Filter categories by search term
  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (category.description && category.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );
  
  // Count items per category
  const getCategoryItemCount = (categoryId: string, type: 'blog' | 'ebook') => {
    if (type === 'blog') {
      return blogs.filter(blog => blog.categoryId === categoryId).length;
    } else {
      return ebooks.filter(ebook => ebook.categoryId === categoryId).length;
    }
  };
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Category Management</h1>
        <p className="text-muted-foreground">Manage categories for blogs and ebooks</p>
      </div>
      
      <Tabs 
        value={activeTab} 
        onValueChange={setActiveTab} 
        className="w-full"
      >
        <div className="flex justify-between items-center mb-4">
          <TabsList>
            <TabsTrigger value="blog" className="flex items-center gap-1">
              <FileText size={16} />
              Blog Categories
            </TabsTrigger>
            <TabsTrigger value="ebook" className="flex items-center gap-1">
              <BookOpen size={16} />
              Ebook Categories
            </TabsTrigger>
          </TabsList>
          
          <Button onClick={() => setIsAddDialogOpen(true)} className="gap-1">
            <Plus size={16} /> Add Category
          </Button>
        </div>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search categories..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            {isLoading && categories.length === 0 ? (
              <div className="flex justify-center items-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <span className="ml-2">Loading categories...</span>
              </div>
            ) : (
              <>
                <TabsContent value="blog" className="mt-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Blogs Count</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredCategories.length > 0 ? (
                        filteredCategories.map((category) => (
                          <TableRow key={category.id}>
                            <TableCell className="font-medium flex items-center gap-2">
                              <TagIcon size={16} className="text-primary" />
                              {category.name}
                            </TableCell>
                            <TableCell>{category.description || '-'}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="text-xs">
                                {getCategoryItemCount(category.id, 'blog')} blogs
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button variant="ghost" size="sm" className="h-8 gap-1" onClick={() => openEditDialog(category)}>
                                  <Edit size={14} />
                                  Edit
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="h-8 gap-1 text-red-500 hover:text-red-600 hover:bg-red-50"
                                  onClick={() => openDeleteDialog(category)}
                                >
                                  <Trash2 size={14} />
                                  Delete
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center py-8">
                            No categories found matching your search criteria.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TabsContent>
                
                <TabsContent value="ebook" className="mt-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Ebooks Count</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredCategories.length > 0 ? (
                        filteredCategories.map((category) => (
                          <TableRow key={category.id}>
                            <TableCell className="font-medium flex items-center gap-2">
                              <TagIcon size={16} className="text-primary" />
                              {category.name}
                            </TableCell>
                            <TableCell>{category.description || '-'}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="text-xs">
                                {getCategoryItemCount(category.id, 'ebook')} ebooks
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button variant="ghost" size="sm" className="h-8 gap-1" onClick={() => openEditDialog(category)}>
                                  <Edit size={14} />
                                  Edit
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="h-8 gap-1 text-red-500 hover:text-red-600 hover:bg-red-50"
                                  onClick={() => openDeleteDialog(category)}
                                >
                                  <Trash2 size={14} />
                                  Delete
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center py-8">
                            No categories found matching your search criteria.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TabsContent>
              </>
            )}
          </CardContent>
        </Card>
      </Tabs>
      
      {/* Add Category Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Category</DialogTitle>
            <DialogDescription>
              Create a new category for blogs and ebooks
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium" htmlFor="categoryName">
                Category Name
              </label>
              <Input 
                id="categoryName" 
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className="mt-1"
                placeholder="e.g., Technology"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium" htmlFor="categoryDescription">
                Category Description (Optional)
              </label>
              <Input 
                id="categoryDescription" 
                value={newCategoryDescription}
                onChange={(e) => setNewCategoryDescription(e.target.value)}
                className="mt-1"
                placeholder="e.g., Technology related articles"
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} disabled={isLoading}>Cancel</Button>
            <Button onClick={handleAddCategory} disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : 'Create Category'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Edit Category Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Category</DialogTitle>
            <DialogDescription>
              Update an existing category
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium" htmlFor="editCategoryName">
                Category Name
              </label>
              <Input 
                id="editCategoryName" 
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className="mt-1"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium" htmlFor="editCategoryDescription">
                Category Description (Optional)
              </label>
              <Input 
                id="editCategoryDescription" 
                value={newCategoryDescription}
                onChange={(e) => setNewCategoryDescription(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} disabled={isLoading}>Cancel</Button>
            <Button onClick={handleEditCategory} disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : 'Update Category'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Delete Category Confirmation */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the category
              "{categoryToDelete?.name}" and potentially affect content associated with it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteCategory} disabled={isLoading} className="bg-red-600 hover:bg-red-700">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminCategories;
