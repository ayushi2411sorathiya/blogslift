
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Coins as CoinsIcon, BookOpen, Share2, ArrowRight, Gift, Award, Wallet } from 'lucide-react';
import { AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { coinService } from '@/services/api';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

const Coins = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(true);
  const [packages, setPackages] = useState<any[]>([]);
  const [isLoadingPackages, setIsLoadingPackages] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<any | null>(null);
  
  useEffect(() => {
    const fetchTransactions = async () => {
      if (user && localStorage.getItem('token')) {
        try {
          setIsLoadingTransactions(true);
          const response = await coinService.getMyTransactions();
          console.log('Transactions response:', response);
          setTransactions(response || []);
        } catch (error) {
          console.error('Error fetching transactions:', error);
          toast.error('Failed to load transaction history');
        } finally {
          setIsLoadingTransactions(false);
        }
      }
    };
    
    fetchTransactions();
  }, [user]);

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        setIsLoadingPackages(true);
        const list = await coinService.listPackages();
        setPackages(list || []);
      } catch (e) {
        toast.error('Failed to load coin packages');
      } finally {
        setIsLoadingPackages(false);
      }
    };
    fetchPackages();
  }, []);
  
  const handleWithdraw = async () => {
    if (!user || user.coins < 100) {
      toast.error('You need at least 100 coins to withdraw');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      await coinService.requestWithdrawal(user.coins);
      toast.success('Withdrawal request submitted! Our team will contact you soon.');
    } catch (error) {
      console.error('Withdrawal request error:', error);
      // Error toast is handled by axios interceptor
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (!user) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-md mx-auto bg-card p-8 rounded-xl shadow-lg">
          <AlertCircle className="mx-auto h-12 w-12 text-primary mb-4" />
          <h1 className="text-2xl font-bold mb-4">Authentication Required</h1>
          <p className="mb-6 text-muted-foreground">
            You need to be logged in to view your coins.
          </p>
          <Button className="btn-primary" onClick={() => navigate('/login')}>
            Log In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8 text-gradient">Your Coin Wallet</h1>
      
      {/* Coin Balance */}
      <div className="bg-gradient-primary text-white rounded-xl p-8 mb-10 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-medium mb-2">Your Balance</h2>
          <div className="text-4xl font-bold flex items-center">
            <CoinsIcon className="mr-2 h-8 w-8 text-accent" />
            {user.coins} Coins
          </div>
          
          {user.coins >= 100 ? (
            <p className="mt-4">You're eligible to withdraw your coins!</p>
          ) : (
            <p className="mt-4">Collect {100 - user.coins} more coins to be eligible for withdrawal</p>
          )}
        </div>
        
        <Button
          onClick={handleWithdraw}
          disabled={user.coins < 100 || isSubmitting}
          className={`bg-blog-accent text-blog-dark hover:bg-blog-accent/80 py-6 px-6 text-lg ${
            user.coins < 100 || isSubmitting ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          <Wallet className="mr-2 h-5 w-5" />
          {isSubmitting ? 'Processing...' : 'Withdraw Coins'}
        </Button>
      </div>
      
      {/* Transaction History */}
      <Card className="mb-10">
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
          <CardDescription>Recent coin earning and withdrawal activities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {isLoadingTransactions ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading transaction history...</p>
              </div>
            ) : transactions.length > 0 ? (
              transactions.map((transaction) => (
                <div key={transaction._id || transaction.id} className="flex items-center justify-between border-b border-muted pb-2">
                  <div>
                    <p className="font-medium">{transaction.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(transaction.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`${transaction.amount > 0 ? 'text-green-500' : 'text-red-500'} font-semibold`}>
                      {transaction.amount > 0 ? '+' : ''}{transaction.amount} coins
                    </p>
                    <p className="text-xs text-muted-foreground capitalize">{transaction.status}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <CoinsIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No transactions yet</h3>
                <p className="text-muted-foreground mb-4">
                  Start earning coins by creating content and sharing blogs
                </p>
                <div className="flex gap-2 justify-center">
                  <Button variant="outline" onClick={() => navigate('/create-blog')}>
                    Create Blog
                  </Button>
                  <Button variant="outline" onClick={() => navigate('/create-ebook')}>
                    Create eBook
                  </Button>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Buy Coins */}
      <h2 className="text-2xl font-bold mb-6">Buy Coins</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {isLoadingPackages ? (
          <div className="col-span-3 text-center py-8 text-muted-foreground">Loading packages...</div>
        ) : packages.length > 0 ? (
          packages.map((pkg) => (
            <Card key={pkg._id || pkg.id} className="transition-all duration-300 hover:shadow-lg">
              <CardHeader>
                <CardTitle>{pkg.name}</CardTitle>
                <CardDescription>
                  {pkg.coins} coins • ${pkg.priceUSD}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Get {pkg.coins} coins for ${pkg.priceUSD}.</p>
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full"
                  onClick={() => { setSelectedPackage(pkg); setConfirmOpen(true); }}
                >
                  Request Package
                </Button>
              </CardFooter>
            </Card>
          ))
        ) : (
          <div className="col-span-3 text-center py-8 text-muted-foreground">No packages available yet.</div>
        )}
      </div>
      
      {/* How to earn coins */}
      <h2 className="text-2xl font-bold mb-6">Ways to Earn Coins</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        <Card className="transition-all duration-300 hover:shadow-lg">
          <CardHeader className="pb-2">
            <BookOpen className="h-8 w-8 text-primary mb-2" />
            <CardTitle>Sell eBooks</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Earn 5 coins every time someone purchases your eBook. Create valuable content that people want to buy!
            </p>
          </CardContent>
          <CardFooter>
            <Button variant="outline" onClick={() => navigate('/create-ebook')} className="w-full">
              Create an eBook <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardFooter>
        </Card>
        
        <Card className="transition-all duration-300 hover:shadow-lg">
          <CardHeader className="pb-2">
            <Share2 className="h-8 w-8 text-primary mb-2" />
            <CardTitle>Share Blogs</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Earn 1 coin every time you share a blog post. Help spread knowledge while earning rewards!
            </p>
          </CardContent>
          <CardFooter>
            <Button variant="outline" onClick={() => navigate('/')} className="w-full">
              Browse Blogs <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardFooter>
        </Card>
        
        <Card className="transition-all duration-300 hover:shadow-lg">
          <CardHeader className="pb-2">
            <Gift className="h-8 w-8 text-primary mb-2" />
            <CardTitle>Buy eBooks</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Earn 5 coins every time you purchase an eBook. Learn and earn at the same time!
            </p>
          </CardContent>
          <CardFooter>
            <Button variant="outline" onClick={() => navigate('/ebooks')} className="w-full">
              Browse eBooks <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardFooter>
        </Card>
      </div>
      
      {/* Withdrawal Information */}
      <div className="bg-muted rounded-xl p-6">
        <h3 className="text-xl font-bold mb-4 flex items-center">
          <Award className="mr-2 h-6 w-6 text-primary" />
          Withdrawal Information
        </h3>
        
        <div className="space-y-4">
          <p>
            Once you collect 300 coins, you can request a withdrawal. Our team will contact you to arrange the payment.
          </p>
          
          <div className="bg-card p-4 rounded-lg">
            <h4 className="font-semibold mb-2">Withdrawal Requirements:</h4>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground">
              <li>Minimum 100 coins required for withdrawal</li>
              <li>Valid payment information must be provided</li>
              <li>Processing time is approximately 3-5 business days</li>
              
            </ul>
          </div>
        </div>
      </div>

      {/* Confirm Request Dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm coin request</DialogTitle>
            <DialogDescription>
              {selectedPackage ? `Are you sure you want to request ${selectedPackage.coins} coins for $${selectedPackage.priceUSD}?` : ''}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>Cancel</Button>
            <Button
              onClick={async () => {
                if (!selectedPackage) return;
                try {
                  await coinService.createPurchaseRequest(selectedPackage._id || selectedPackage.id);
                  toast.success('Request sent. Admin will review and notify you.');
                } catch (e) {
                  toast.error('Failed to send request');
                } finally {
                  setConfirmOpen(false);
                }
              }}
            >
              Yes, request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Coins;
