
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
  DialogTrigger,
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
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  Link,
  Calendar,
  LayoutDashboard,
  Search
} from 'lucide-react';
import ImageUpload from '@/components/ImageUpload';
import { UploadResponse } from '@/services/uploadService';
import { imageUtils } from '@/utils/imageUtils';

const AdminAds: React.FC = () => {
  const { ads, fetchAllAds, addAd, updateAd, deleteAd } = useBlog();
  const [search, setSearch] = useState('');
  const [selectedPosition, setSelectedPosition] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isPreviewDialogOpen, setIsPreviewDialogOpen] = useState(false);
  
  const [currentAd, setCurrentAd] = useState<any>(null);
  const [adForm, setAdForm] = useState({
    title: '',
    imageUrl: '',
    targetUrl: '',
    position: 'sidebar',
    active: true,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0]
  });
  
  // Handle uploaded image data
  const [adImageData, setAdImageData] = useState<UploadResponse | null>(null);

  // Fetch ads on component mount
  useEffect(() => {
    fetchAllAds();
  }, []);
  
  // Filter ads based on search and filters
  const filteredAds = ads.filter((ad) => {
    const matchesSearch = ad.title.toLowerCase().includes(search.toLowerCase()) || 
                          ad.targetUrl.toLowerCase().includes(search.toLowerCase());
    const matchesPosition = selectedPosition === 'all' ? true : ad.position === selectedPosition;
    const matchesStatus = selectedStatus === 'all' ? true : 
                          (selectedStatus === 'active' ? ad.active : !ad.active);
    
    return matchesSearch && matchesPosition && matchesStatus;
  });
  
  // Reset filters
  const resetFilters = () => {
    setSearch('');
    setSelectedPosition('all');
    setSelectedStatus('all');
  };
  
  // Open ad form for adding new ad
  const openAddDialog = () => {
    setAdForm({
      title: '',
      imageUrl: '',
      targetUrl: '',
      position: 'sidebar',
      active: true,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0]
    });
    setAdImageData(null);
    setIsAddDialogOpen(true);
  };
  
  // Open ad form for editing
  const openEditDialog = (ad: any) => {
    setCurrentAd(ad);
    setAdForm({
      title: ad.title,
      imageUrl: ad.imageUrl,
      targetUrl: ad.targetUrl,
      position: ad.position,
      active: ad.active,
      startDate: new Date(ad.startDate).toISOString().split('T')[0],
      endDate: new Date(ad.endDate).toISOString().split('T')[0]
    });
    setAdImageData(null);
    setIsEditDialogOpen(true);
  };
  
  // Open delete confirmation
  const openDeleteDialog = (ad: any) => {
    setCurrentAd(ad);
    setIsDeleteDialogOpen(true);
  };
  
  // Open ad preview
  const openPreviewDialog = (ad: any) => {
    setCurrentAd(ad);
    setIsPreviewDialogOpen(true);
  };
  
  // Handle form input changes
  const handleFormChange = (field: string, value: string | boolean) => {
    setAdForm(prev => ({ ...prev, [field]: value }));
  };
  
  // Handle ad image upload
  const handleAdImageUpload = (imageData: UploadResponse) => {
    setAdImageData(imageData);
    setAdForm(prev => ({ ...prev, imageUrl: imageData.filename }));
  };
  
  // Handle ad image remove
  const handleAdImageRemove = () => {
    setAdImageData(null);
    setAdForm(prev => ({ ...prev, imageUrl: '' }));
  };
  
  // Add new ad
  const handleAddAd = async () => {
    // Validate form
    if (!adForm.title.trim() || !adForm.imageUrl.trim() || !adForm.targetUrl.trim()) {
      toast.error("Please fill out all required fields");
      return;
    }
    
    try {
      await addAd(adForm);
      setIsAddDialogOpen(false);
    } catch (error) {
      console.error('Error creating ad:', error);
    }
  };
  
  // Update existing ad
  const handleUpdateAd = async () => {
    if (!currentAd) return;
    
    // Validate form
    if (!adForm.title.trim() || !adForm.imageUrl.trim() || !adForm.targetUrl.trim()) {
      toast.error("Please fill out all required fields");
      return;
    }
    
    try {
      await updateAd(currentAd.id, adForm);
      setIsEditDialogOpen(false);
    } catch (error) {
      console.error('Error updating ad:', error);
    }
  };
  
  // Delete ad
  const handleDeleteAd = async () => {
    if (!currentAd) return;
    
    try {
      await deleteAd(currentAd.id);
      setIsDeleteDialogOpen(false);
    } catch (error) {
      console.error('Error deleting ad:', error);
    }
  };
  
  // Toggle ad active status
  const toggleAdStatus = async (ad: any) => {
    try {
      await updateAd(ad.id, { ...ad, active: !ad.active });
    } catch (error) {
      console.error('Error toggling ad status:', error);
    }
  };
  
  // Helper function to get position display name
  const getPositionDisplay = (position: string) => {
    switch (position) {
      case 'sidebar': return 'Sidebar';
      case 'in-content': return 'In-Content';
      case 'homepage': return 'Homepage';
      case 'blog-detail': return 'Blog Detail';
      default: return position;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Ad Management</h1>
          <p className="text-muted-foreground">Manage advertisements across the platform</p>
        </div>
        <Button onClick={openAddDialog} className="gap-2">
          <Plus size={16} /> Add New Ad
        </Button>
      </div>
      
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4 items-end mb-6">
            {/* Search and filters */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search ads..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2">
              <Select value={selectedPosition} onValueChange={setSelectedPosition}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="All Positions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Positions</SelectItem>
                  <SelectItem value="sidebar">Sidebar</SelectItem>
                  <SelectItem value="in-content">In-Content</SelectItem>
                  <SelectItem value="homepage">Homepage</SelectItem>
                  <SelectItem value="blog-detail">Blog Detail</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
              
              <Button variant="outline" onClick={resetFilters}>Reset</Button>
            </div>
          </div>
          
          <Tabs defaultValue="grid">
            <TabsList className="mb-4">
              <TabsTrigger value="grid">Grid View</TabsTrigger>
              <TabsTrigger value="list">List View</TabsTrigger>
            </TabsList>
            
            {/* Grid View */}
            <TabsContent value="grid" className="mt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredAds.map(ad => (
                  <div key={ad.id} className="border rounded-lg overflow-hidden">
                    <div className="relative">
                      <AspectRatio ratio={16/9}>
                        <img 
                          src={imageUtils.getImageUrl(ad.imageUrl)} 
                          alt={ad.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = imageUtils.getPlaceholderUrl(400, 225, 'Ad Image Not Found');
                          }}
                        />
                      </AspectRatio>
                      <div className="absolute top-2 right-2 flex gap-1">
                        <Badge className={ad.active ? 
                          "bg-green-100 text-green-800 hover:bg-green-100 hover:text-green-800" : 
                          "bg-red-100 text-red-800 hover:bg-red-100 hover:text-red-800"
                        }>
                          {ad.active ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="p-4">
                      <h3 className="font-semibold text-lg mb-2">{ad.title}</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Link size={14} />
                          <span className="truncate">{ad.targetUrl}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <LayoutDashboard size={14} />
                          <span>{getPositionDisplay(ad.position)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Calendar size={14} />
                          <span>{new Date(ad.startDate).toLocaleDateString()} - {new Date(ad.endDate).toLocaleDateString()}</span>
                        </div>
                      </div>
                      
                      <div className="mt-4 flex justify-between">
                        <div className="flex gap-1">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => openPreviewDialog(ad)}
                            className="h-8"
                          >
                            <Eye size={14} className="mr-1" /> Preview
                          </Button>
                        </div>
                        <div className="flex gap-1">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => openEditDialog(ad)}
                            className="h-8"
                          >
                            <Edit size={14} className="mr-1" /> Edit
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => openDeleteDialog(ad)}
                            className="h-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                          >
                            <Trash2 size={14} className="mr-1" /> Delete
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* Add New Ad Card */}
                <div 
                  className="border rounded-lg border-dashed flex flex-col items-center justify-center p-6 h-[350px] cursor-pointer hover:bg-muted/30 transition-colors"
                  onClick={openAddDialog}
                >
                  <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                    <Plus size={24} className="text-muted-foreground" />
                  </div>
                  <p className="text-lg font-medium">Add New Ad</p>
                  <p className="text-sm text-muted-foreground text-center mt-1">
                    Click to create a new advertisement
                  </p>
                </div>
                
                {filteredAds.length === 0 && (
                  <div className="col-span-3 py-8 text-center">
                    <p className="text-muted-foreground">No ads found matching your search criteria.</p>
                  </div>
                )}
              </div>
            </TabsContent>
            
            {/* List View */}
            <TabsContent value="list" className="mt-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Position</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAds.length > 0 ? (
                    filteredAds.map((ad) => (
                      <TableRow key={ad.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-12 rounded bg-muted overflow-hidden">
                              <img 
                                src={imageUtils.getImageUrl(ad.imageUrl)} 
                                alt={ad.title}
                                className="h-full w-full object-cover"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  target.src = imageUtils.getPlaceholderUrl(48, 48, 'Ad Image Not Found');
                                }}
                              />
                            </div>
                            <div>
                              <p className="font-medium">{ad.title}</p>
                              <p className="text-xs text-muted-foreground truncate max-w-[150px]">
                                {ad.targetUrl}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{getPositionDisplay(ad.position)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Switch 
                              checked={ad.active} 
                              onCheckedChange={() => toggleAdStatus(ad)}
                            />
                            <Badge className={ad.active ? 
                              "bg-green-100 text-green-800 hover:bg-green-100 hover:text-green-800" : 
                              "bg-red-100 text-red-800 hover:bg-red-100 hover:text-red-800"
                            }>
                              {ad.active ? "Active" : "Inactive"}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{new Date(ad.startDate).toLocaleDateString()}</div>
                            <div className="text-muted-foreground">to</div>
                            <div>{new Date(ad.endDate).toLocaleDateString()}</div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="sm" onClick={() => openPreviewDialog(ad)}>
                              <Eye size={14} className="mr-1" /> View
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => openEditDialog(ad)}>
                              <Edit size={14} className="mr-1" /> Edit
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => openDeleteDialog(ad)}
                              className="text-red-500 hover:text-red-600 hover:bg-red-50"
                            >
                              <Trash2 size={14} className="mr-1" /> Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8">
                        No ads found matching your search criteria.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      
      {/* Add Ad Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Add New Ad</DialogTitle>
            <DialogDescription>
              Create a new advertisement to display on the platform
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Ad Title</Label>
                <Input
                  id="title"
                  value={adForm.title}
                  onChange={(e) => handleFormChange('title', e.target.value)}
                  placeholder="Enter ad title"
                  className="mt-1"
                />
              </div>
              
              <div>
                <ImageUpload
                  onImageUpload={handleAdImageUpload}
                  onImageRemove={handleAdImageRemove}
                  currentImage={adForm.imageUrl ? imageUtils.getImageUrl(adForm.imageUrl) : undefined}
                  label="Ad Image"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="targetUrl">Target URL</Label>
                <Input
                  id="targetUrl"
                  value={adForm.targetUrl}
                  onChange={(e) => handleFormChange('targetUrl', e.target.value)}
                  placeholder="https://example.com/landing-page"
                  className="mt-1"
                />
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="position">Ad Position</Label>
                <Select 
                  value={adForm.position} 
                  onValueChange={(value) => handleFormChange('position', value)}
                >
                  <SelectTrigger id="position" className="mt-1">
                    <SelectValue placeholder="Select position" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sidebar">Sidebar</SelectItem>
                    <SelectItem value="in-content">In-Content</SelectItem>
                    <SelectItem value="homepage">Homepage</SelectItem>
                    <SelectItem value="blog-detail">Blog Detail</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={adForm.startDate}
                    onChange={(e) => handleFormChange('startDate', e.target.value)}
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <Label htmlFor="endDate">End Date</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={adForm.endDate}
                    onChange={(e) => handleFormChange('endDate', e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
              
              <div className="flex items-center space-x-2 pt-2">
                <Switch
                  id="active"
                  checked={adForm.active}
                  onCheckedChange={(checked) => handleFormChange('active', checked)}
                />
                <Label htmlFor="active">Active</Label>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddAd}>Create Ad</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Edit Ad Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Edit Ad</DialogTitle>
            <DialogDescription>
              Update the advertisement details
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-title">Ad Title</Label>
                <Input
                  id="edit-title"
                  value={adForm.title}
                  onChange={(e) => handleFormChange('title', e.target.value)}
                  className="mt-1"
                />
              </div>
              
              <div>
                <ImageUpload
                  onImageUpload={handleAdImageUpload}
                  onImageRemove={handleAdImageRemove}
                  currentImage={adForm.imageUrl ? imageUtils.getImageUrl(adForm.imageUrl) : undefined}
                  label="Ad Image"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="edit-targetUrl">Target URL</Label>
                <Input
                  id="edit-targetUrl"
                  value={adForm.targetUrl}
                  onChange={(e) => handleFormChange('targetUrl', e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-position">Ad Position</Label>
                <Select 
                  value={adForm.position} 
                  onValueChange={(value) => handleFormChange('position', value)}
                >
                  <SelectTrigger id="edit-position" className="mt-1">
                    <SelectValue placeholder="Select position" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sidebar">Sidebar</SelectItem>
                    <SelectItem value="in-content">In-Content</SelectItem>
                    <SelectItem value="homepage">Homepage</SelectItem>
                    <SelectItem value="blog-detail">Blog Detail</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-startDate">Start Date</Label>
                  <Input
                    id="edit-startDate"
                    type="date"
                    value={adForm.startDate}
                    onChange={(e) => handleFormChange('startDate', e.target.value)}
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <Label htmlFor="edit-endDate">End Date</Label>
                  <Input
                    id="edit-endDate"
                    type="date"
                    value={adForm.endDate}
                    onChange={(e) => handleFormChange('endDate', e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
              
              <div className="flex items-center space-x-2 pt-2">
                <Switch
                  id="edit-active"
                  checked={adForm.active}
                  onCheckedChange={(checked) => handleFormChange('active', checked)}
                />
                <Label htmlFor="edit-active">Active</Label>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateAd}>Update Ad</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Delete Ad Confirmation */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Ad</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this advertisement? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteAd}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      {/* Ad Preview Dialog */}
      {currentAd && (
        <Dialog open={isPreviewDialogOpen} onOpenChange={setIsPreviewDialogOpen}>
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle>Ad Preview</DialogTitle>
              <DialogDescription>
                Preview how this ad will appear on the platform
              </DialogDescription>
            </DialogHeader>
            
            <div className="py-4">
              <div className="rounded-lg overflow-hidden border">
                <AspectRatio ratio={16/9}>
                  <img 
                    src={imageUtils.getImageUrl(currentAd.imageUrl)} 
                    alt={currentAd.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = imageUtils.getPlaceholderUrl(400, 225, 'Ad Image Not Found');
                    }}
                  />
                </AspectRatio>
              </div>
              
              <div className="mt-4 space-y-4">
                <div>
                  <p className="text-sm font-medium">Title</p>
                  <p>{currentAd.title}</p>
                </div>
                
                <div>
                  <p className="text-sm font-medium">Target URL</p>
                  <p className="text-blue-600 hover:underline">
                    <a href={currentAd.targetUrl} target="_blank" rel="noopener noreferrer">
                      {currentAd.targetUrl}
                    </a>
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Position</p>
                    <p>{getPositionDisplay(currentAd.position)}</p>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium">Status</p>
                    <Badge className={currentAd.active ? 
                      "bg-green-100 text-green-800" : 
                      "bg-red-100 text-red-800"
                    }>
                      {currentAd.active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Start Date</p>
                    <p>{new Date(currentAd.startDate).toLocaleDateString()}</p>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium">End Date</p>
                    <p>{new Date(currentAd.endDate).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsPreviewDialogOpen(false)}>
                Close
              </Button>
              <Button onClick={() => {
                setIsPreviewDialogOpen(false);
                openEditDialog(currentAd);
              }}>
                Edit
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default AdminAds;
