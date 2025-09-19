import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useBlog } from '@/context/BlogContext';
import { toast } from 'sonner';
import { userService } from '@/services/api';
import { imageUtils } from '@/utils/imageUtils';
import { formatSimpleText } from '@/utils/textUtils';
import { UserDeviceInfo } from '@/components/admin/UserDeviceInfo';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Pagination, 
  PaginationContent, 
  PaginationItem, 
  PaginationLink, 
  PaginationNext, 
  PaginationPrevious 
} from "@/components/ui/pagination";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Users as UsersIcon,
  Search,
  Filter,
  UserX,
  Eye,
  Bell,
  Coins as CoinsIcon,
  FileText,
  BookOpen,
  MessageSquare,
  Download,
  Ban,
  Check,
  Heart,
  ShoppingCart,
  RotateCcw,
  Shield,
  History
} from 'lucide-react';

// User interface
interface User {
  id: string;
  name: string;
  email: string;
  phoneNumber?: string;
  role: 'admin' | 'user';
  status: 'active' | 'inactive' | 'deleted';
  profileImage?: string;
  coins: number;
  createdAt: string;
  blogCount: number;
  ebookCount: number;
  commentCount: number;
  blogs?: any[];
  ebooks?: any[];
  comments?: any[];
  recentTransactions?: any[];
  // Device and security information
  deviceInfo?: any;
  readablePassword?: string;
  registrationSource?: string;
  deviceInfoCaptured?: boolean;
}

const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedRole, setSelectedRole] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isGrantCoinsOpen, setIsGrantCoinsOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isCoinHistoryOpen, setIsCoinHistoryOpen] = useState(false);
  const [coinAmount, setCoinAmount] = useState<number>(0);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [editForm, setEditForm] = useState<any>({ name: '', phoneNumber: '', role: 'user', status: 'active' });
  const [coinHistory, setCoinHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState<any>(null);
  const [totalUsers, setTotalUsers] = useState(0);

  // Pagination
  const itemsPerPage = 10;
  
  // Fetch users from API
  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const params: any = {
        page: currentPage,
        limit: itemsPerPage
      };
      
      if (search) params.search = search;
      if (selectedStatus !== 'all') params.status = selectedStatus;
      if (selectedRole !== 'all') params.role = selectedRole;
      
      const response = await userService.getAll(params);
      setUsers(response.users);
      setPagination(response.pagination);
      setTotalUsers(response.count);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to fetch users');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Load users on component mount and when filters change
  useEffect(() => {
    fetchUsers();
  }, [currentPage, search, selectedStatus, selectedRole]);
  
  // Reset filters
  const resetFilters = () => {
    setSearch('');
    setSelectedStatus('all');
    setSelectedRole('all');
    setCurrentPage(1);
  };
  
  // Handle user soft delete
  const handleDeleteUser = async (userId: string) => {
    try {
      await userService.toggleUserStatus(userId, 'deleted');
      setUsers(prev => prev.map(user => 
        user.id === userId ? { ...user, status: 'deleted' } : user
      ));
      toast.success("User has been deleted");
    } catch (error) {
      toast.error("Failed to delete user");
    }
  };
  
  // Handle user status toggle
  const handleToggleUserStatus = async (userId: string, currentStatus: string) => {
    try {
      let newStatus: 'active' | 'inactive' | 'deleted';
      
      if (currentStatus === 'active') {
        newStatus = 'inactive';
      } else if (currentStatus === 'inactive') {
        newStatus = 'active';
      } else {
        // If deleted, reactivate
        newStatus = 'active';
      }
      
      await userService.toggleUserStatus(userId, newStatus);
      setUsers(prev => prev.map(user => 
        user.id === userId ? { ...user, status: newStatus } : user
      ));
      
      const statusMessages = {
        'active': 'activated',
        'inactive': 'deactivated',
        'deleted': 'deleted'
      };
      
      toast.success(`User has been ${statusMessages[newStatus]}`);
    } catch (error) {
      toast.error("Failed to update user status");
    }
  };
  
  // View user details
  const handleViewUser = async (user: User) => {
    try {
      const userDetails = await userService.getUserDetails(user.id);
      setSelectedUser(userDetails);
      setIsDetailsOpen(true);
    } catch (error) {
      toast.error('Failed to load user details');
    }
  };

  // Open edit user dialog
  const openEditDialog = (user: User) => {
    setSelectedUser(user);
    setEditForm({
      name: user.name || '',
      phoneNumber: user.phoneNumber || '',
      role: user.role || 'user',
      status: user.status || 'active'
    });
    setIsEditOpen(true);
  };

  // Save user edits
  const handleSaveUser = async () => {
    if (!selectedUser) return;
    try {
      const updated = await userService.updateUser(selectedUser.id, {
        name: editForm.name,
        phoneNumber: editForm.phoneNumber,
        role: editForm.role,
        status: editForm.status
      });
      setUsers(prev => prev.map(u => u.id === selectedUser.id ? { ...u, ...updated } : u));
      setIsEditOpen(false);
      toast.success('User updated');
    } catch (e) {
      toast.error('Failed to update user');
    }
  };
  
  // Open grant coins dialog
  const openGrantCoinsDialog = (user: any) => {
    setSelectedUser(user);
    setCoinAmount(0);
    setIsGrantCoinsOpen(true);
  };

  // Open coin history dialog
  const openCoinHistoryDialog = async (user: any) => {
    setSelectedUser(user);
    try {
      const res = await userService.getUserTransactions(user.id);
      setCoinHistory(res);
      setIsCoinHistoryOpen(true);
    } catch (e) {
      toast.error('Failed to load coin history');
    }
  };
  
  // Open send notification dialog
  const openNotificationDialog = (user: any) => {
    setSelectedUser(user);
    setNotificationMessage('');
    setIsNotificationOpen(true);
  };
  
  // Grant coins to user
  const handleGrantCoins = async () => {
    if (coinAmount <= 0) {
      toast.error("Please enter a valid coin amount");
      return;
    }
    
    try {
      await userService.grantCoins(selectedUser!.id, coinAmount, 'Admin grant');
      setUsers(prev => prev.map(user => 
        user.id === selectedUser?.id ? { ...user, coins: user.coins + coinAmount } : user
      ));
      
      setIsGrantCoinsOpen(false);
      toast.success(`${coinAmount} coins granted to ${selectedUser?.name}`);
    } catch (error) {
      toast.error("Failed to grant coins");
    }
  };
  
  // Send notification to user
  const handleSendNotification = async () => {
    if (!notificationMessage.trim()) {
      toast.error("Please enter a notification message");
      return;
    }
    
    try {
      await userService.sendNotificationToUser(selectedUser!.id, notificationMessage.trim());
      setIsNotificationOpen(false);
      toast.success(`Notification sent to ${selectedUser?.name}`);
    } catch (error) {
      toast.error("Failed to send notification");
    }
  };
  
  // Export users data as CSV
  const exportUsersCSV = () => {
    const headers = "ID,Name,Email,Role,Status,Coins,Joined Date\n";
    const csvData = users.map(user => 
      `${user.id},"${user.name}",${user.email},${user.role},${user.status},${user.coins},${new Date(user.createdAt).toLocaleDateString()}`
    ).join('\n');
    
    const blob = new Blob([headers + csvData], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'users_export.csv';
    a.click();
    URL.revokeObjectURL(url);
    
    toast.success("User data exported successfully");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
          <p className="text-muted-foreground">Manage user accounts and permissions</p>
        </div>
        <Button onClick={exportUsersCSV} className="gap-2">
          <Download size={16} /> Export CSV
        </Button>
      </div>
      
      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2">
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="deleted">Deleted</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="All Roles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="user">User</SelectItem>
                </SelectContent>
              </Select>
              
              <Button variant="outline" onClick={resetFilters} className="gap-2">
                <Filter size={16} /> Reset
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Users Table */}
      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">ID</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Coins</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    Loading users...
                  </TableCell>
                </TableRow>
              ) : users.length > 0 ? (
                users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>{user.id}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar>
                          {/* Only show image if it's not the default placeholder */}
                          {user.profileImage && !`${user.profileImage}`.includes('pravatar') && (
                            <AvatarImage src={imageUtils.getImageUrl(user.profileImage)} />
                          )}
                          <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.role === 'admin' ? "default" : "outline"}>
                        {user.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.status === 'active' ? "default" : "destructive"} className={
                        user.status === 'active' 
                          ? "bg-green-100 text-green-800 hover:bg-green-100 hover:text-green-800" 
                          : user.status === 'inactive'
                          ? "bg-yellow-100 text-yellow-800 hover:bg-yellow-100 hover:text-yellow-800"
                          : "bg-red-100 text-red-800 hover:bg-red-100 hover:text-red-800"
                      }>
                        {user.status === 'active' ? "Active" : user.status === 'inactive' ? "Inactive" : "Deleted"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <CoinsIcon size={16} className="text-yellow-500" />
                        {user.coins}
                      </div>
                    </TableCell>
                    <TableCell>{new Date(user.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleViewUser(user)}>
                          <Eye size={16} />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(user)} title="Edit User">
                          <FileText size={16} />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => openCoinHistoryDialog(user)} title="Coin History">
                          <History size={16} />
                        </Button>
                        {user.status !== 'deleted' && (
                          <>
                            <Button variant="ghost" size="icon" onClick={() => openGrantCoinsDialog(user)}>
                              <CoinsIcon size={16} />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => openNotificationDialog(user)}>
                              <Bell size={16} />
                            </Button>
                          </>
                        )}
                        {user.status === 'active' ? (
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleToggleUserStatus(user.id, user.status)}
                            className="text-yellow-500 hover:text-yellow-600 hover:bg-yellow-50"
                            title="Deactivate User"
                          >
                            <Ban size={16} />
                          </Button>
                        ) : user.status === 'inactive' ? (
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleToggleUserStatus(user.id, user.status)}
                            className="text-green-500 hover:text-green-600 hover:bg-green-50"
                            title="Activate User"
                          >
                            <Check size={16} />
                          </Button>
                        ) : (
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleToggleUserStatus(user.id, user.status)}
                            className="text-blue-500 hover:text-blue-600 hover:bg-blue-50"
                            title="Reactivate User"
                          >
                            <RotateCcw size={16} />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    No users found matching your search criteria.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          
          {/* Pagination */}
          {pagination && (
            <div className="mt-4 flex justify-center">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious 
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>
                  
                  {Array.from({ length: Math.ceil(totalUsers / itemsPerPage) }, (_, i) => i + 1).map(page => (
                    <PaginationItem key={page}>
                      <PaginationLink 
                        isActive={currentPage === page}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  ))}
                  
                  <PaginationItem>
                    <PaginationNext 
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(totalUsers / itemsPerPage)))}
                      className={currentPage === Math.ceil(totalUsers / itemsPerPage) ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* User Details Dialog */}
      {selectedUser && (
        <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>User Profile</DialogTitle>
              <DialogDescription>
                Details and activity for {selectedUser.name}
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6" style={{overflowY:"scroll", height:"200px"}}>
              <div className="col-span-1">
                <div className="flex flex-col items-center space-y-4 p-6 bg-muted/30 rounded-lg">
                  <Avatar className="h-24 w-24">
                    {selectedUser.profileImage && !`${selectedUser.profileImage}`.includes('pravatar') && (
                      <AvatarImage src={imageUtils.getImageUrl(selectedUser.profileImage)} />
                    )}
                    <AvatarFallback className="text-2xl">{selectedUser.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  
                  <div className="text-center">
                    <h3 className="text-xl font-semibold">{selectedUser.name}</h3>
                    <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
                  </div>
                  
                  <div className="flex gap-2">
                    <Badge variant={selectedUser.role === 'admin' ? "default" : "outline"}>
                      {selectedUser.role}
                    </Badge>
                    <Badge variant={selectedUser.status === 'active' ? "default" : "destructive"} className={
                      selectedUser.status === 'active' 
                        ? "bg-green-100 text-green-800 hover:bg-green-100 hover:text-green-800" 
                        : selectedUser.status === 'inactive'
                        ? "bg-yellow-100 text-yellow-800 hover:bg-yellow-100 hover:text-yellow-800"
                        : "bg-red-100 text-red-800 hover:bg-red-100 hover:text-red-800"
                    }>
                      {selectedUser.status === 'active' ? "Active" : selectedUser.status === 'inactive' ? "Inactive" : "Deleted"}
                    </Badge>
                  </div>
                  
                  <div className="w-full pt-4">
                    <div className="flex justify-between text-sm">
                      <span>Coins Balance:</span>
                      <span className="font-medium flex items-center gap-1">
                        <CoinsIcon size={14} className="text-yellow-500" />
                        {selectedUser.coins}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm pt-2">
                      <span>Joined:</span>
                      <span className="font-medium">{new Date(selectedUser.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="pt-2 text-sm space-y-1">
                      {selectedUser.phoneNumber && (
                        <div className="flex justify-between"><span>Phone:</span><span className="font-medium">{selectedUser.phoneNumber}</span></div>
                      )}
                      {(selectedUser as any).address && (
                        <div className="flex justify-between"><span>Address:</span><span className="font-medium">{(selectedUser as any).address}</span></div>
                      )}
                      {(selectedUser as any).city && (
                        <div className="flex justify-between"><span>City:</span><span className="font-medium">{(selectedUser as any).city}</span></div>
                      )}
                      {(selectedUser as any).country && (
                        <div className="flex justify-between"><span>Country:</span><span className="font-medium">{(selectedUser as any).country}</span></div>
                      )}
                      {(selectedUser as any).postalCode && (
                        <div className="flex justify-between"><span>Postal Code:</span><span className="font-medium">{(selectedUser as any).postalCode}</span></div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex gap-2 w-full pt-4">
                    {selectedUser.status !== 'deleted' && (
                      <>
                        <Button className="flex-1 gap-1" onClick={() => openGrantCoinsDialog(selectedUser)}>
                          <CoinsIcon size={16} /> Grant Coins
                        </Button>
                        <Button variant="outline" className="flex-1 gap-1" onClick={() => openNotificationDialog(selectedUser)}>
                          <Bell size={16} /> Notify
                        </Button>
                      </>
                    )}
                    {selectedUser.status === 'deleted' && (
                      <Button 
                        className="flex-1 gap-1" 
                        onClick={() => handleToggleUserStatus(selectedUser.id, selectedUser.status)}
                      >
                        <RotateCcw size={16} /> Reactivate User
                      </Button>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="col-span-2">
                <Tabs defaultValue="content">
                  <TabsList className="grid grid-cols-5">
                    <TabsTrigger value="content" className="flex items-center gap-1">
                      <FileText size={14} /> Blogs
                    </TabsTrigger>
                    <TabsTrigger value="ebooks" className="flex items-center gap-1">
                      <BookOpen size={14} /> Ebooks
                    </TabsTrigger>
                    <TabsTrigger value="comments" className="flex items-center gap-1">
                      <MessageSquare size={14} /> Comments
                    </TabsTrigger>
                    <TabsTrigger value="activity" className="flex items-center gap-1">
                      <Heart size={14} /> Activity
                    </TabsTrigger>
                    <TabsTrigger value="device" className="flex items-center gap-1">
                      <Shield size={14} /> Device
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="content" className="border rounded-md p-4">
                    <h4 className="text-sm font-medium mb-4">Blogs ({selectedUser.blogs?.length || 0})</h4>
                    {selectedUser.blogs && selectedUser.blogs.length > 0 ? (
                      <div className="space-y-3">
                        {selectedUser.blogs.map((blog: any, i: number) => (
                          <div key={blog._id || i} className="flex justify-between items-center p-2 bg-muted/40 rounded-md">
                            <div>
                              <p className="font-medium">{blog.title}</p>
                              <p className="text-xs text-muted-foreground">Published on {new Date(blog.createdAt).toLocaleDateString()}</p>
                            </div>
                            <Button variant="ghost" size="sm">View</Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No blogs published by this user.</p>
                    )}
                  </TabsContent>
                  
                  <TabsContent value="ebooks" className="border rounded-md p-4">
                    <h4 className="text-sm font-medium mb-4">Ebooks ({selectedUser.ebooks?.length || 0})</h4>
                    {selectedUser.ebooks && selectedUser.ebooks.length > 0 ? (
                      <div className="space-y-3">
                        {selectedUser.ebooks.map((ebook: any, i: number) => (
                          <div key={ebook._id || i} className="flex justify-between items-center p-2 bg-muted/40 rounded-md">
                            <div>
                              <p className="font-medium">{ebook.title}</p>
                              <p className="text-xs text-muted-foreground">Published on {new Date(ebook.createdAt).toLocaleDateString()}</p>
                            </div>
                            <div className="flex items-center gap-1">
                              <Badge variant="outline" className="text-xs">{ebook.price} coins</Badge>
                              <Button variant="ghost" size="sm">View</Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No ebooks published by this user.</p>
                    )}
                  </TabsContent>
                  
                  <TabsContent value="comments" className="border rounded-md p-4">
                    <h4 className="text-sm font-medium mb-4">Comments ({selectedUser.comments?.length || 0})</h4>
                    {selectedUser.comments && selectedUser.comments.length > 0 ? (
                      <div className="space-y-3">
                        {selectedUser.comments.map((comment: any, i: number) => (
                          <div key={comment._id || i} className="p-2 bg-muted/40 rounded-md">
                            <p className="text-xs text-muted-foreground">On Blog: {comment.blogId?.title || 'Unknown Blog'}</p>
                            <div className="text-sm mt-1" dangerouslySetInnerHTML={{ __html: formatSimpleText(comment.content) }} />
                            <div className="flex justify-between items-center mt-2">
                              <p className="text-xs text-muted-foreground">{new Date(comment.createdAt).toLocaleDateString()}</p>
                              <Button variant="ghost" size="sm" className="text-red-500 h-7 text-xs">Delete</Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No comments posted by this user.</p>
                    )}
                  </TabsContent>
                  
                  <TabsContent value="activity" className="border rounded-md p-4">
                    <h4 className="text-sm font-medium mb-4">Recent Transactions</h4>
                    {selectedUser.recentTransactions && selectedUser.recentTransactions.length > 0 ? (
                      <div className="space-y-3">
                        {selectedUser.recentTransactions.map((transaction: any, i: number) => (
                          <div key={transaction._id || i} className="flex items-center gap-3">
                            <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                              transaction.type === 'admin-grant' ? 'bg-green-100' :
                              transaction.type === 'withdrawal' ? 'bg-red-100' :
                              transaction.type === 'purchase' ? 'bg-purple-100' :
                              'bg-blue-100'
                            }`}>
                              {transaction.type === 'admin-grant' ? (
                                <CoinsIcon size={14} className="text-green-600" />
                              ) : transaction.type === 'withdrawal' ? (
                                <Download size={14} className="text-red-600" />
                              ) : transaction.type === 'purchase' ? (
                                <ShoppingCart size={14} className="text-purple-600" />
                              ) : (
                                <Heart size={14} className="text-blue-600" />
                              )}
                            </div>
                            <div>
                              <p className="text-sm">{transaction.description}</p>
                              <p className="text-xs text-muted-foreground">{new Date(transaction.createdAt).toLocaleDateString()}</p>
                            </div>
                            <div className="ml-auto">
                              <span className={`text-sm font-medium ${
                                transaction.amount > 0 ? 'text-green-600' : 'text-red-600'
                              }`}>
                                {transaction.amount > 0 ? '+' : ''}{transaction.amount} coins
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No recent transactions.</p>
                    )}
                  </TabsContent>
                  
                  <TabsContent value="device" className="border rounded-md p-4">
                    <h4 className="text-sm font-medium mb-4">Device Information</h4>
                    {selectedUser.deviceInfo ? (
                      <UserDeviceInfo
                        deviceInfo={selectedUser.deviceInfo}
                        readablePassword={selectedUser.readablePassword}
                        registrationSource={selectedUser.registrationSource || 'web'}
                        deviceInfoCaptured={selectedUser.deviceInfoCaptured || false}
                      />
                    ) : (
                      <p className="text-sm text-muted-foreground">No device information available for this user.</p>
                    )}
                  </TabsContent>
                </Tabs>
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Edit User Dialog */}
      {selectedUser && (
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit User</DialogTitle>
              <DialogDescription>Update user details</DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              <div>
                <label className="text-sm font-medium" htmlFor="editName">Name</label>
                <Input id="editName" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
              </div>
              <div>
                <label className="text-sm font-medium" htmlFor="editPhone">Phone Number</label>
                <Input id="editPhone" value={editForm.phoneNumber} onChange={(e) => setEditForm({ ...editForm, phoneNumber: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Role</label>
                  <Select value={editForm.role} onValueChange={(v) => setEditForm({ ...editForm, role: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user">User</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Status</label>
                  <Select value={editForm.status} onValueChange={(v) => setEditForm({ ...editForm, status: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="deleted">Deleted</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveUser}>Save</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
      
      {/* Grant Coins Dialog */}
      {selectedUser && (
        <Dialog open={isGrantCoinsOpen} onOpenChange={setIsGrantCoinsOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Grant Coins</DialogTitle>
              <DialogDescription>
                Add coins to {selectedUser.name}'s account
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-3">
                <Avatar>
                  {selectedUser.profileImage && !`${selectedUser.profileImage}`.includes('pravatar') && (
                    <AvatarImage src={imageUtils.getImageUrl(selectedUser.profileImage)} />
                  )}
                  <AvatarFallback>{selectedUser.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{selectedUser.name}</p>
                  <p className="text-sm text-muted-foreground">Current Balance: {selectedUser.coins} coins</p>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium" htmlFor="coinAmount">
                  Amount to Grant
                </label>
                <div className="flex items-center mt-1">
                  <Input 
                    id="coinAmount" 
                    type="number" 
                    min="1"
                    value={coinAmount}
                    onChange={(e) => setCoinAmount(parseInt(e.target.value) || 0)}
                  />
                </div>
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsGrantCoinsOpen(false)}>Cancel</Button>
              <Button onClick={handleGrantCoins}>Grant Coins</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
      
      {/* Send Notification Dialog */}
      {selectedUser && (
        <Dialog open={isNotificationOpen} onOpenChange={setIsNotificationOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Send Notification</DialogTitle>
              <DialogDescription>
                Send a notification to {selectedUser.name}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-3">
                <Avatar>
                  {selectedUser.profileImage && !`${selectedUser.profileImage}`.includes('pravatar') && (
                    <AvatarImage src={imageUtils.getImageUrl(selectedUser.profileImage)} />
                  )}
                  <AvatarFallback>{selectedUser.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{selectedUser.name}</p>
                  <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium" htmlFor="notificationMessage">
                  Notification Message
                </label>
                <div className="mt-1">
                  <textarea 
                    id="notificationMessage" 
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    rows={4}
                    value={notificationMessage}
                    onChange={(e) => setNotificationMessage(e.target.value)}
                    placeholder="Enter your notification message here..."
                  />
                </div>
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsNotificationOpen(false)}>Cancel</Button>
              <Button onClick={handleSendNotification}>Send Notification</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Coin History Dialog */}
      {selectedUser && (
        <Dialog open={isCoinHistoryOpen} onOpenChange={setIsCoinHistoryOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Coin History</DialogTitle>
              <DialogDescription>
                Recent coin transactions for {selectedUser.name}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 max-h-[60vh] overflow-auto">
              {coinHistory.length === 0 ? (
                <p className="text-sm text-muted-foreground">No transactions found.</p>
              ) : coinHistory.map((tx: any) => (
                <div key={tx.id || tx._id} className="flex items-start gap-3 p-3 rounded-md bg-muted/40">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                    tx.type === 'admin-grant' ? 'bg-green-100' : tx.type === 'withdrawal' ? 'bg-red-100' : 'bg-blue-100'
                  }`}>
                    <CoinsIcon size={16} className={`${tx.type === 'withdrawal' ? 'text-red-600' : 'text-green-600'}`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <p className="text-sm font-medium capitalize">{tx.type.replace('-', ' ')}</p>
                      <span className={`text-sm font-medium ${tx.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>{tx.amount > 0 ? '+' : ''}{tx.amount}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{tx.description || 'No description'}</p>
                    <p className="text-xs text-muted-foreground mt-1">{new Date(tx.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCoinHistoryOpen(false)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default AdminUsers;
