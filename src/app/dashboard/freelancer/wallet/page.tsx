'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from "sonner";
import { useWallet } from '@solana/wallet-adapter-react';
import { PublicKey } from '@solana/web3.js';
import { 
  Wallet, 
  Download, 
  Upload, 
  History, 
  TrendingUp, 
  TrendingDown, 
  Eye, 
  EyeOff,
  Copy,
  ExternalLink,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
//import { formatDistanceToNow } from 'date-fns';

interface WalletBalance {
  available: number;
  pending: number;
  escrow: number;
  total: number;
}

interface Transaction {
  id: string;
  type: 'deposit' | 'withdrawal' | 'payment_received' | 'payment_sent' | 'escrow_deposit' | 'escrow_release';
  amount: number;
  status: 'completed' | 'pending' | 'failed' | 'cancelled';
  description: string;
  timestamp: string;
  txHash?: string;
  projectId?: string;
  clientName?: string;
}

const statusColors = {
  completed: 'bg-green-100 text-green-800',
  pending: 'bg-yellow-100 text-yellow-800',
  failed: 'bg-red-100 text-red-800',
  cancelled: 'bg-gray-100 text-gray-800'
};

const statusIcons = {
  completed: CheckCircle,
  pending: Clock,
  failed: XCircle,
  cancelled: AlertCircle
};

export default function FreelancerWallet() {
  const { publicKey, connected } = useWallet();
  
  const [balance, setBalance] = useState<WalletBalance>({
    available: 0,
    pending: 0,
    escrow: 0,
    total: 0
  });
  
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showBalance, setShowBalance] = useState(true);
  const [filter, setFilter] = useState<'all' | 'deposit' | 'withdrawal' | 'payment_received' | 'payment_sent' | 'escrow_deposit' | 'escrow_release'>('all');
  
  // Withdrawal state
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawAddress, setWithdrawAddress] = useState('');

  useEffect(() => {
    if (connected && publicKey) {
      loadWalletData();
      setWithdrawAddress(publicKey.toBase58());
    }
  }, [connected, publicKey]);

  useEffect(() => {
    filterTransactions();
  }, [transactions, filter]);

  const loadWalletData = async () => {
    setIsLoading(true);
    try {
      // Mock data for demonstration
      const mockBalance: WalletBalance = {
        available: 12500.75,
        pending: 2300.00,
        escrow: 1800.25,
        total: 16601.00
      };

      const mockTransactions: Transaction[] = [
        {
          id: 'tx_001',
          type: 'payment_received',
          amount: 2500.00,
          status: 'completed',
          description: 'Payment for E-commerce Website Development',
          timestamp: '2024-01-15T10:30:00Z',
          txHash: '3K7zHp9Q2RfXvCbE8nJ5mW1pY6dS4tA9uF2gL8vN',
          projectId: 'proj_123',
          clientName: 'TechCorp Inc.'
        },
        {
          id: 'tx_002',
          type: 'withdrawal',
          amount: -1000.00,
          status: 'completed',
          description: 'Withdrawal to personal wallet',
          timestamp: '2024-01-14T16:45:00Z',
          txHash: '9M2aXpR4fGvNbT8yU5cS1kJ7iL3wE6hD9mZ4nA8v'
        },
        {
          id: 'tx_003',
          type: 'payment_received',
          amount: 1200.50,
          status: 'pending',
          description: 'Payment for Mobile App UI Design - Milestone 2',
          timestamp: '2024-01-14T14:20:00Z',
          projectId: 'proj_456',
          clientName: 'StartupX'
        },
        {
          id: 'tx_004',
          type: 'escrow_release',
          amount: 3000.00,
          status: 'completed',
          description: 'Escrow release for Logo Design Project',
          timestamp: '2024-01-13T09:15:00Z',
          txHash: '7F4bKpL9sQwE2tR6vN8hM3xY1aU5iC7dG9jO4zB',
          projectId: 'proj_789',
          clientName: 'BrandCo'
        },
        {
          id: 'tx_005',
          type: 'payment_received',
          amount: 1800.25,
          status: 'completed',
          description: 'Payment for Smart Contract Development',
          timestamp: '2024-01-12T11:30:00Z',
          txHash: '5V8xLpQ3mTwR9eS2fH6nK1yA4dC7jM8uB3gZ5vN',
          projectId: 'proj_321',
          clientName: 'CryptoTech'
        },
        {
          id: 'tx_006',
          type: 'withdrawal',
          amount: -500.00,
          status: 'failed',
          description: 'Failed withdrawal - insufficient network fees',
          timestamp: '2024-01-11T08:45:00Z'
        }
      ];

      setBalance(mockBalance);
      setTransactions(mockTransactions);
    } catch (error) {
      console.error('Failed to load wallet data:', error);
      toast.error('Failed to load wallet data');
    } finally {
      setIsLoading(false);
    }
  };

  const filterTransactions = () => {
    let filtered = transactions;
    if (filter !== 'all') {
      filtered = transactions.filter(tx => tx.type === filter);
    }
    setFilteredTransactions(filtered);
  };

  const handleWithdrawal = async () => {
    if (!withdrawAmount || !withdrawAddress) {
      toast.error('Please enter amount and withdrawal address');
      return;
    }

    const amount = parseFloat(withdrawAmount);
    if (amount <= 0 || amount > balance.available) {
      toast.error('Invalid withdrawal amount');
      return;
    }

    try {
      // Validate Solana address
      new PublicKey(withdrawAddress);
    } catch {
      toast.error('Invalid Solana address');
      return;
    }

    setIsWithdrawing(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Add withdrawal transaction
      const newTransaction: Transaction = {
        id: `tx_${Date.now()}`,
        type: 'withdrawal',
        amount: -amount,
        status: 'pending',
        description: `Withdrawal to ${withdrawAddress.slice(0, 8)}...${withdrawAddress.slice(-8)}`,
        timestamp: new Date().toISOString()
      };

      setTransactions(prev => [newTransaction, ...prev]);
      setBalance(prev => ({
        ...prev,
        available: prev.available - amount,
        total: prev.total - amount
      }));

      toast.success('Withdrawal initiated successfully');
      setWithdrawAmount('');
    } catch (error) {
      toast.error('Withdrawal failed');
    } finally {
      setIsWithdrawing(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(Math.abs(amount));
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Wallet</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage your TaskFi wallet balance and transaction history
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => setShowBalance(!showBalance)}
            className="flex items-center gap-2"
          >
            {showBalance ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {showBalance ? 'Hide' : 'Show'} Balance
          </Button>
        </div>
      </div>

      {/* Wallet Balance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Balance</CardTitle>
            <Wallet className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {showBalance ? `$${balance.available.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '••••••'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Ready for withdrawal
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {showBalance ? `$${balance.pending.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '••••••'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Processing payments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Escrow</CardTitle>
            <AlertCircle className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {showBalance ? `$${balance.escrow.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '••••••'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Held for active projects
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {showBalance ? `$${balance.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '••••••'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              All funds combined
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              Quick Actions
            </CardTitle>
            <CardDescription>
              Manage your wallet funds
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Dialog>
              <DialogTrigger asChild>
                <Button className="w-full" disabled={balance.available <= 0}>
                  <Download className="h-4 w-4 mr-2" />
                  Withdraw Funds
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Withdraw Funds</DialogTitle>
                  <DialogDescription>
                    Withdraw USDC to your Solana wallet address
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="amount">Amount (USDC)</Label>
                    <Input
                      id="amount"
                      type="number"
                      placeholder="0.00"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      max={balance.available}
                      step="0.01"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Available: ${balance.available.toLocaleString('en-US', { minimumFractionDigits: 2 })} USDC
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="address">Solana Wallet Address</Label>
                    <div className="flex gap-2">
                      <Input
                        id="address"
                        placeholder="Enter Solana address"
                        value={withdrawAddress}
                        onChange={(e) => setWithdrawAddress(e.target.value)}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setWithdrawAddress(publicKey?.toBase58() || '')}
                        disabled={!publicKey}
                      >
                        Use Connected
                      </Button>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={handleWithdrawal}
                      disabled={isWithdrawing}
                      className="flex-1"
                    >
                      {isWithdrawing ? 'Processing...' : 'Withdraw'}
                    </Button>
                  </div>
                  <div className="text-xs text-gray-500 p-3 bg-gray-50 rounded-md">
                    <p>• Withdrawals are processed within 5-10 minutes</p>
                    <p>• Network fees will be deducted from withdrawal amount</p>
                    <p>• Minimum withdrawal: $10 USDC</p>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            <div className="space-y-3 pt-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600">Connected Wallet:</span>
              </div>
              {publicKey && (
                <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-md">
                  <code className="text-xs flex-1">
                    {`${publicKey.toBase58().slice(0, 8)}...${publicKey.toBase58().slice(-8)}`}
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(publicKey.toBase58())}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Transaction History */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                Transaction History
              </CardTitle>
              <Select value={filter} onValueChange={(value: any) => setFilter(value)}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Transactions</SelectItem>
                  <SelectItem value="payment_received">Payments Received</SelectItem>
                  <SelectItem value="withdrawal">Withdrawals</SelectItem>
                  <SelectItem value="escrow_deposit">Escrow Deposits</SelectItem>
                  <SelectItem value="escrow_release">Escrow Releases</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : filteredTransactions.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <History className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No transactions found</p>
                </div>
              ) : (
                filteredTransactions.map((transaction) => {
                  const StatusIcon = statusIcons[transaction.status];
                  const isPositive = transaction.amount > 0;
                  
                  return (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`p-2 rounded-full ${
                          isPositive ? 'bg-green-100' : 'bg-red-100'
                        }`}>
                          {isPositive ? (
                            <TrendingUp className="h-4 w-4 text-green-600" />
                          ) : (
                            <TrendingDown className="h-4 w-4 text-red-600" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-gray-900 truncate">
                            {transaction.description}
                          </p>
                          <div className="flex items-center gap-4 mt-1">
                            <p className="text-sm text-gray-500">
                              {formatDistanceToNow(new Date(transaction.timestamp), { addSuffix: true })}
                            </p>
                            {transaction.clientName && (
                              <Badge variant="outline" className="text-xs">
                                {transaction.clientName}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className={`font-semibold ${
                            isPositive ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {isPositive ? '+' : ''}{formatAmount(transaction.amount)}
                          </p>
                          <div className="flex items-center gap-1">
                            <StatusIcon className="h-3 w-3" />
                            <Badge 
                              variant="secondary" 
                              className={`text-xs ${statusColors[transaction.status]}`}
                            >
                              {transaction.status}
                            </Badge>
                          </div>
                        </div>
                        {transaction.txHash && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => window.open(`https://solscan.io/tx/${transaction.txHash}`, '_blank')}
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}