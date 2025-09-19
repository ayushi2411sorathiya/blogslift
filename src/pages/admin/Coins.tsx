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
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Coins as CoinsIcon,
  Users,
  Search,
  Filter,
  Download,
  ArrowDown,
  ArrowUp,
  DollarSign,
  BookOpen,
  Share2,
  Settings,
  Calendar,
  Check,
  X,
  FileText,
  BadgeCheck,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { coinService, userService } from '@/services/api';
import { imageUtils } from '@/utils/imageUtils';

// Import Transaction type from BlogContext
import { Transaction } from '@/context/BlogContext';

// Extend Transaction type for admin view
type AdminTransaction = Transaction & {
  _id: string;
  userImage?: string;
  balance: number;
  reference?: string;
  processedAt?: Date;
  notes?: string;
  approvalNote?: string;
  rejectionReason?: string;
};

// Define reward settings type
type RewardSettings = {
  ebookPurchase: number;
  ebookSale: number;
  blogShare: number;
  blogComment: number;
  withdrawMinimum: number;
};

const AdminCoins: React.FC = () => {
  const { fetchTransactions, processTransaction, updateCoinSettings } = useBlog();
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [rewardSettings, setRewardSettings] = useState<RewardSettings>({
  ebookPurchase: 2,
  ebookSale: 8,
  blogShare: 5,
  blogComment: 1,
  withdrawMinimum: 10
  });
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTransactions, setTotalTransactions] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [packages, setPackages] = useState<any[]>([]);
  const [isPackageDialogOpen, setIsPackageDialogOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<any | null>(null);
  const [packageForm, setPackageForm] = useState({ name: '', coins: 0, priceUSD: 0, status: 'active' as 'active'|'inactive' });
  const [requests, setRequests] = useState<any[]>([]);
  
  const [isSettingsDialogOpen, setIsSettingsDialogOpen] = useState(false);
  const [isGrantDialogOpen, setIsGrantDialogOpen] = useState(false);
  const [isWithdrawDialogOpen, setIsWithdrawDialogOpen] = useState(false);
  const [isApproveDialogOpen, setIsApproveDialogOpen] = useState(false);
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  
  const [grantForm, setGrantForm] = useState({
    userId: '',
    userName: '',
    amount: 0,
    description: ''
  });
  
  const [settingsForm, setSettingsForm] = useState({
    ebookPurchase: rewardSettings.ebookPurchase,
    ebookSale: rewardSettings.ebookSale,
    blogShare: rewardSettings.blogShare,
    blogComment: rewardSettings.blogComment,
    withdrawMinimum: rewardSettings.withdrawMinimum
  });
  
  const [selectedTransaction, setSelectedTransaction] = useState<AdminTransaction | null>(null);
  const [approvalNote, setApprovalNote] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');

  // Fetch transactions on component mount and when filters change
  useEffect(() => {
    fetchAllTransactions();
  }, [currentPage, search, selectedType, selectedStatus, selectedDate]);

  useEffect(() => {
    const init = async () => {
      try {
        const list = await coinService.listPackages();
        setPackages(list || []);
        const reqs = await coinService.listPurchaseRequests();
        setRequests(reqs || []);
      } catch (e) {
        // ignore
      }
    };
    init();
  }, []);

  const fetchAllTransactions = async () => {
    try {
      setIsLoading(true);
      
      // Build query parameters
      const params = new URLSearchParams();
      params.append('page', currentPage.toString());
      params.append('limit', '10'); // 10 items per page
      
      if (search) {
        params.append('description', search);
      }
      
      if (selectedType !== 'all') {
        params.append('type', selectedType);
      }
      
      if (selectedStatus !== 'all') {
        params.append('status', selectedStatus);
      }
      
      // Add date filter if needed
      if (selectedDate !== 'all') {
        const now = new Date();
        let startDate = new Date();
        
        switch (selectedDate) {
          case 'today':
            startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            break;
          case 'week':
            startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            break;
          case 'month':
            startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            break;
        }
        
        params.append('createdAt[gte]', startDate.toISOString());
      }
      
      const response = await fetchTransactions(params.toString());
      console.log('Fetched transactions:', response);
      
      if (response && response.data) {
        // Cast to AdminTransaction type since backend returns additional fields
        setTransactions(response.data as AdminTransaction[]);
        setTotalTransactions(response.count);
        setTotalPages(Math.ceil(response.count / 10));
      } else {
        setTransactions([]);
        setTotalTransactions(0);
        setTotalPages(1);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
      toast.error('Failed to fetch transactions');
      setTransactions([]);
      setTotalTransactions(0);
      setTotalPages(1);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshData = async () => {
    setIsRefreshing(true);
    setCurrentPage(1);
    await fetchAllTransactions();
    setIsRefreshing(false);
  };



  const resetFilters = () => {
    setSearch('');
    setSelectedType('all');
    setSelectedStatus('all');
    setSelectedDate('all');
    setCurrentPage(1);
  };
  
  const handleSaveSettings = async () => {
    try {
      await updateCoinSettings(settingsForm);
    setRewardSettings(settingsForm);
    setIsSettingsDialogOpen(false);
      toast.success('Settings updated successfully');
    } catch (error) {
      console.error('Error updating settings:', error);
      toast.error('Failed to update settings');
    }
  };

  const handleGrantCoins = async () => {
    try {
      if (!grantForm.userId || grantForm.amount <= 0) {
        toast.error('Please fill all required fields');
      return;
    }
    
      await userService.grantCoins(grantForm.userId, grantForm.amount, grantForm.description);
      setIsGrantDialogOpen(false);
      setGrantForm({ userId: '', userName: '', amount: 0, description: '' });
      await fetchAllTransactions();
      toast.success('Coins granted successfully');
    } catch (error) {
      console.error('Error granting coins:', error);
      toast.error('Failed to grant coins');
    }
  };

  const handleApproveWithdraw = async () => {
    if (!selectedTransaction) return;
    
    try {
      await processTransaction(selectedTransaction.id, 'approved');
    setIsApproveDialogOpen(false);
    setSelectedTransaction(null);
    setApprovalNote('');
      await fetchAllTransactions();
      toast.success('Withdrawal approved successfully');
    } catch (error) {
      console.error('Error approving withdrawal:', error);
      toast.error('Failed to approve withdrawal');
    }
  };

  const handleRejectWithdraw = async () => {
    if (!selectedTransaction) return;
    
    try {
      await processTransaction(selectedTransaction.id, 'rejected');
    setIsRejectDialogOpen(false);
    setSelectedTransaction(null);
    setRejectionReason('');
      await fetchAllTransactions();
      toast.success('Withdrawal rejected successfully');
    } catch (error) {
      console.error('Error rejecting withdrawal:', error);
      toast.error('Failed to reject withdrawal');
    }
  };

  const openApproveDialog = (transaction: AdminTransaction) => {
    setSelectedTransaction(transaction);
    setIsApproveDialogOpen(true);
  };
  
  const openRejectDialog = (transaction: AdminTransaction) => {
    setSelectedTransaction(transaction);
    setIsRejectDialogOpen(true);
  };
  
  const exportTransactionsCSV = () => {
    const headers = ['Date', 'User', 'Type', 'Amount', 'Balance', 'Description', 'Status'];
    const csvContent = [
      headers.join(','),
      ...transactions.map(t => [
        new Date(t.createdAt).toLocaleDateString(),
        t.userName,
        getTransactionTypeName(t.type),
        t.amount,
        t.balance,
        t.description,
        t.status || 'approved'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };
  
  const getTransactionTypeName = (type: string) => {
    const typeNames: { [key: string]: string } = {
      'withdraw': 'Withdrawal',
      'ebook-sale': 'eBook Sale',
      'ebook-purchase': 'eBook Purchase',
      'blog-share': 'Blog Share',
      'admin-grant': 'Admin Grant',
      'withdraw-request': 'Withdrawal Request',
      'referral-bonus': 'Referral Bonus',
      'referral-reward': 'Referral Reward'
    };
    return typeNames[type] || type;
  };

  const getTransactionTypeColor = (type: string) => {
    const colors: { [key: string]: string } = {
      'withdraw': 'bg-red-100 text-red-800',
      'ebook-sale': 'bg-green-100 text-green-800',
      'ebook-purchase': 'bg-blue-100 text-blue-800',
      'blog-share': 'bg-purple-100 text-purple-800',
      'admin-grant': 'bg-yellow-100 text-yellow-800',
      'withdraw-request': 'bg-orange-100 text-orange-800',
      'referral-bonus': 'bg-indigo-100 text-indigo-800',
      'referral-reward': 'bg-teal-100 text-teal-800'
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      'pending': 'bg-yellow-100 text-yellow-800',
      'approved': 'bg-green-100 text-green-800',
      'rejected': 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  // Calculate statistics for current page
  const filteredTransactionsCount = transactions.length;
  const totalEarnings = transactions
    .filter(t => t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);
  const totalWithdrawals = transactions
    .filter(t => t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  const pendingWithdrawals = transactions
    .filter(t => t.type === 'withdraw' && t.status === 'pending')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  if (isLoading) {
  return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Coin Management</h1>
          <p className="text-muted-foreground">Manage user coins and transactions</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={refreshData} disabled={isRefreshing} variant="outline">
            <RefreshCw className={`mr-2 h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Dialog open={isSettingsDialogOpen} onOpenChange={setIsSettingsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Settings className="mr-2 h-4 w-4" />
                Settings
          </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Coin Reward Settings</DialogTitle>
                <DialogDescription>
                  Configure coin rewards for different activities
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="ebookPurchase">eBook Purchase Reward</Label>
                  <Input
                    id="ebookPurchase"
                    type="number"
                    value={settingsForm.ebookPurchase}
                    onChange={(e) => setSettingsForm({...settingsForm, ebookPurchase: parseInt(e.target.value)})}
                  />
                </div>
                <div>
                  <Label htmlFor="ebookSale">eBook Sale Reward</Label>
                  <Input
                    id="ebookSale"
                    type="number"
                    value={settingsForm.ebookSale}
                    onChange={(e) => setSettingsForm({...settingsForm, ebookSale: parseInt(e.target.value)})}
                  />
                </div>
                <div>
                  <Label htmlFor="blogShare">Blog Share Reward</Label>
                  <Input
                    id="blogShare"
                    type="number"
                    value={settingsForm.blogShare}
                    onChange={(e) => setSettingsForm({...settingsForm, blogShare: parseInt(e.target.value)})}
                  />
                </div>
                <div>
                  <Label htmlFor="blogComment">Blog Comment Reward</Label>
                  <Input
                    id="blogComment"
                    type="number"
                    value={settingsForm.blogComment}
                    onChange={(e) => setSettingsForm({...settingsForm, blogComment: parseInt(e.target.value)})}
                  />
                </div>
                <div>
                  <Label htmlFor="withdrawMinimum">Minimum Withdrawal</Label>
                  <Input
                    id="withdrawMinimum"
                    type="number"
                    value={settingsForm.withdrawMinimum}
                    onChange={(e) => setSettingsForm({...settingsForm, withdrawMinimum: parseInt(e.target.value)})}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsSettingsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveSettings}>
                  Save Settings
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTransactions}</div>
            <p className="text-xs text-muted-foreground">
              All time transactions
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <ArrowUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">+{totalEarnings}</div>
            <p className="text-xs text-muted-foreground">
              Coins earned by users
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Withdrawals</CardTitle>
            <ArrowDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">-{totalWithdrawals}</div>
            <p className="text-xs text-muted-foreground">
              Coins withdrawn by users
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Withdrawals</CardTitle>
            <AlertCircle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{pendingWithdrawals}</div>
            <p className="text-xs text-muted-foreground">
              Awaiting approval
            </p>
          </CardContent>
        </Card>
      </div>
      
          {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="search">Search</Label>
                  <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                  id="search"
                  placeholder="Search users or descriptions..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                
            <div>
              <Label htmlFor="type">Type</Label>
                  <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger>
                  <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="withdraw">Withdrawal</SelectItem>
                  <SelectItem value="ebook-sale">eBook Sale</SelectItem>
                  <SelectItem value="ebook-purchase">eBook Purchase</SelectItem>
                  <SelectItem value="blog-share">Blog Share</SelectItem>
                  <SelectItem value="admin-grant">Admin Grant</SelectItem>
                    </SelectContent>
                  </Select>
            </div>
                  
            <div>
              <Label htmlFor="status">Status</Label>
                  <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger>
                  <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
            </div>
                  
            <div>
              <Label htmlFor="date">Date Range</Label>
                  <Select value={selectedDate} onValueChange={setSelectedDate}>
                <SelectTrigger>
                  <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Time</SelectItem>
                      <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                    </SelectContent>
                  </Select>
            </div>
          </div>
          
          <div className="flex justify-between items-center mt-4">
            <p className="text-sm text-muted-foreground">
              Showing {transactions.length} of {totalTransactions} transactions
            </p>
            <Button variant="outline" onClick={resetFilters}>
              Reset Filters
                  </Button>
              </div>
            </CardContent>
          </Card>
          
      {/* Packages Management */}
      <Card className="mb-6">
        <CardHeader className="flex items-center justify-between">
          <div>
            <CardTitle>Coin Packages</CardTitle>
            <CardDescription>Manage purchasable coin packs</CardDescription>
          </div>
          <Button onClick={() => { setEditingPackage(null); setPackageForm({ name: '', coins: 0, priceUSD: 0, status: 'active' }); setIsPackageDialogOpen(true); }}>Add Package</Button>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {packages.map((pkg) => (
              <Card key={pkg._id || pkg.id} className="border">
                <CardHeader>
                  <CardTitle>{pkg.name}</CardTitle>
                  <CardDescription>{pkg.coins} coins • ${pkg.priceUSD} • {pkg.status}</CardDescription>
                </CardHeader>
                <CardFooter className="flex gap-2">
                  <Button variant="outline" onClick={() => { setEditingPackage(pkg); setPackageForm({ name: pkg.name, coins: pkg.coins, priceUSD: pkg.priceUSD, status: pkg.status }); setIsPackageDialogOpen(true); }}>Edit</Button>
                  <Button variant="outline" onClick={async () => { await coinService.deletePackage(pkg._id || pkg.id); setPackages(prev => prev.filter(p => (p._id||p.id)!==(pkg._id||pkg.id))); toast.success('Package deleted'); }}>Delete</Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={isPackageDialogOpen} onOpenChange={setIsPackageDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingPackage ? 'Edit Package' : 'Add Package'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label htmlFor="pkgName">Name</Label>
              <Input id="pkgName" value={packageForm.name} onChange={(e) => setPackageForm({ ...packageForm, name: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="pkgCoins">Coins</Label>
              <Input id="pkgCoins" type="number" value={packageForm.coins} onChange={(e) => setPackageForm({ ...packageForm, coins: parseInt(e.target.value) || 0 })} />
            </div>
            <div>
              <Label htmlFor="pkgPrice">Price (USD)</Label>
              <Input id="pkgPrice" type="number" value={packageForm.priceUSD} onChange={(e) => setPackageForm({ ...packageForm, priceUSD: parseFloat(e.target.value) || 0 })} />
            </div>
            <div>
              <Label htmlFor="pkgStatus">Status</Label>
              <Select value={packageForm.status} onValueChange={(v) => setPackageForm({ ...packageForm, status: v as 'active'|'inactive' })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPackageDialogOpen(false)}>Cancel</Button>
            <Button onClick={async () => {
              try {
                if (editingPackage) {
                  const updated = await coinService.updatePackage(editingPackage._id || editingPackage.id, packageForm);
                  setPackages(prev => prev.map(p => (p._id||p.id)===(editingPackage._id||editingPackage.id) ? updated : p));
                  toast.success('Package updated');
                } else {
                  const created = await coinService.createPackage(packageForm);
                  setPackages(prev => [created, ...prev]);
                  toast.success('Package created');
                }
                setIsPackageDialogOpen(false);
              } catch (e) {
                toast.error('Failed to save package');
              }
            }}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Requests Management */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Coin Purchase Requests</CardTitle>
          <CardDescription>Approve or reject user requests</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Package</TableHead>
                <TableHead>Coins</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground">No requests</TableCell></TableRow>
              ) : requests.map((r) => (
                <TableRow key={r._id || r.id}>
                  <TableCell>{r.userName} ({r.userEmail})</TableCell>
                  <TableCell>{r.packageId?.name || '—'}</TableCell>
                  <TableCell>{r.coins}</TableCell>
                  <TableCell>${r.priceUSD}</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(r.status)}>{r.status}</Badge>
                  </TableCell>
                  <TableCell>{new Date(r.createdAt).toLocaleString()}</TableCell>
                  <TableCell>
                    {r.status === 'pending' && (
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={async () => { await coinService.processPurchaseRequest(r._id || r.id, 'approved'); setRequests(prev => prev.map(x => (x._id||x.id)===(r._id||r.id) ? { ...x, status: 'approved' } : x)); toast.success('Request approved'); }}>Approve</Button>
                        <Button size="sm" variant="outline" onClick={async () => { await coinService.processPurchaseRequest(r._id || r.id, 'rejected'); setRequests(prev => prev.map(x => (x._id||x.id)===(r._id||r.id) ? { ...x, status: 'rejected' } : x)); toast.success('Request rejected'); }}>Reject</Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Transactions Table */}
            <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Transaction History</CardTitle>
              <CardDescription>
                All coin transactions across the platform
              </CardDescription>
            </div>
            <Button onClick={exportTransactionsCSV} variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </CardHeader>
        <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                <TableHead>User</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Amount</TableHead>
                <TableHead>Balance</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
              {transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8">
                    <div className="flex flex-col items-center">
                      <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No transactions found</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                                 transactions.map((transaction) => (
                   <TableRow key={transaction.id}>
                          <TableCell>
                      <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                           {transaction.userImage && (
                             <AvatarImage src={imageUtils.getImageUrl(transaction.userImage)} />
                           )}
                          <AvatarFallback>
                            {transaction.userName.substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                              </Avatar>
                        <div>
                          <p className="font-medium">{transaction.userName}</p>
                          <p className="text-xs text-muted-foreground">{transaction.userId}</p>
                        </div>
                            </div>
                          </TableCell>
                          <TableCell>
                      <Badge className={getTransactionTypeColor(transaction.type)}>
                        {getTransactionTypeName(transaction.type)}
                      </Badge>
                          </TableCell>
                          <TableCell>
                      <span className={`font-semibold ${transaction.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {transaction.amount > 0 ? '+' : ''}{transaction.amount}
                      </span>
                          </TableCell>
                                         <TableCell>{transaction.balance || 0}</TableCell>
                    <TableCell className="max-w-xs">
                      <p className="truncate">{transaction.description}</p>
                          </TableCell>
                          <TableCell>
                      <Badge className={getStatusColor(transaction.status || 'approved')}>
                        {transaction.status || 'approved'}
                      </Badge>
                          </TableCell>
                          <TableCell>
                      {new Date(transaction.createdAt).toLocaleDateString()}
                          </TableCell>
                    <TableCell>
                      {transaction.type === 'withdraw' && transaction.status === 'pending' && (
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                            variant="outline"
                            onClick={() => openApproveDialog(transaction)}
                      >
                            <Check className="h-3 w-3" />
                      </Button>
                        <Button
                          size="sm"
                        variant="outline"
                            onClick={() => openRejectDialog(transaction)}
                      >
                            <X className="h-3 w-3" />
                      </Button>
                  </div>
                              )}
                            </TableCell>
                          </TableRow>
                        ))
                    )}
                  </TableBody>
                </Table>
                
                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-4 flex justify-between items-center">
                    <div className="text-sm text-muted-foreground">
                      Showing {((currentPage - 1) * 10) + 1} to {Math.min(currentPage * 10, totalTransactions)} of {totalTransactions} transactions
                    </div>
                    <Pagination>
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious 
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                          />
                        </PaginationItem>
                        
                        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                          let pageNum;
                          if (totalPages <= 5) {
                            pageNum = i + 1;
                          } else if (currentPage <= 3) {
                            pageNum = i + 1;
                          } else if (currentPage >= totalPages - 2) {
                            pageNum = totalPages - 4 + i;
                          } else {
                            pageNum = currentPage - 2 + i;
                          }
                          
                          return (
                            <PaginationItem key={pageNum}>
                              <PaginationLink 
                                isActive={currentPage === pageNum}
                                onClick={() => setCurrentPage(pageNum)}
                              >
                                {pageNum}
                              </PaginationLink>
                            </PaginationItem>
                          );
                        })}
                        
                        <PaginationItem>
                          <PaginationNext 
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                          />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  </div>
                )}
              </CardContent>
            </Card>
      
      {/* Approval Dialog */}
      <Dialog open={isApproveDialogOpen} onOpenChange={setIsApproveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve Withdrawal</DialogTitle>
            <DialogDescription>
              Are you sure you want to approve this withdrawal request?
            </DialogDescription>
          </DialogHeader>
            <div className="space-y-4">
                    <div>
              <Label htmlFor="approvalNote">Approval Note (Optional)</Label>
              <Textarea
                id="approvalNote"
                placeholder="Add a note about this approval..."
                value={approvalNote}
                onChange={(e) => setApprovalNote(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsApproveDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleApproveWithdraw}>
              Approve Withdrawal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Rejection Dialog */}
      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Withdrawal</DialogTitle>
            <DialogDescription>
              Are you sure you want to reject this withdrawal request?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
                <div>
              <Label htmlFor="rejectionReason">Rejection Reason</Label>
                <Textarea
                id="rejectionReason"
                placeholder="Please provide a reason for rejection..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                required
                />
              </div>
            </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRejectDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleRejectWithdraw} disabled={!rejectionReason.trim()}>
              Reject Withdrawal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminCoins;
