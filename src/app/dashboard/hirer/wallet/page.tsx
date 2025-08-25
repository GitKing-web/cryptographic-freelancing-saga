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
import { toast } from 'sonner';
import { useWallet } from '@solana/wallet-adapter-react';
import { PublicKey } from '@solana/web3.js';
import { 
  Wallet, 
  Plus, 
  Send, 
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
  AlertCircle,
  Shield,
  CreditCard
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface WalletBalance {
  available: number;
  escrow: number;
  total: number;
}

interface Transaction {
  id: string;
  type: 'deposit' | 'payment_sent' | 'escrow_deposit' | 'escrow_refund' | 'fee_payment';
  amount: number;
  status: 'completed' | 'pending' | 'failed' | 'cancelled';
  description: string;
  timestamp: string;
  txHash?: string;
  projectId?: string;
  freelancerName?: string;
}

interface EscrowProject {
  id: string;
  title: string;
  freelancerName: string;
  amount: number;
  status: 'active' | 'completed' | 'disputed';
  deadline: string;
  milestones: {
    title: string;
    amount: number;
    status: 'pending' | 'completed' | 'approved';
  }[];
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

export default function HirerWallet() {
  const { publicKey, connected } = useWallet();
  
  const [balance, setBalance] = useState<WalletBalance>({
    available: 0,
    escrow: 0,
    total: 0
  });
  
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [escrowProjects, setEscrowProjects] = useState<EscrowProject[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showBalance, setShowBalance] = useState(true);
  const [filter, setFilter] = useState<'all' | 'deposit' | 'payment_sent' | 'escrow_deposit' | 'escrow_refund' | 'fee_payment'>('all');
  
  // Deposit state
  const [isDepositing, setIsDepositing] = useState(false);
  const [depositAmount, setDepositAmount] = useState('');
  const [depositMethod, setDepositMethod] = useState<'crypto' | 'card'>('crypto');

  useEffect(() => {
    if (connected && publicKey) {
      loadWalletData();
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
        available: 8500.25,
        escrow: 12750.00,
        total: 21250.25
      };

      const mockTransactions: Transaction[] = [
        {
          id: 'tx_001',
          type: 'deposit',
          amount: 5000.00,
          status: 'completed',
          description: 'Deposit via credit card',
          timestamp: '2024-01-15T09:30:00Z',
          txHash: '5K9pLm2fGvNbT8yU3cS1kJ7iL9wE6hD4mZ8nA5v'
        },
        {
          id: 'tx_002',
          type: 'escrow_deposit',
          amount: -3500.00,
          status: 'completed',
          description: 'Escrow deposit for E-commerce Website Development',
          timestamp: '2024-01-14T16:20:00Z',
          txHash: '8M4aXpR9fGvNbT2yU7cS3kJ1iL6wE4hD2mZ9nA1v',
          projectId: 'proj_123',
          freelancerName: 'Alice Smith'
        },
        {
          id: 'tx_003',
          type: 'payment_sent',
          amount: -2500.00,
          status: 'completed',
          description: 'Payment to freelancer for Logo Design completion',
          timestamp: '2024-01-14T14:15:00Z',
          txHash: '3F7bKpL4sQwE9tR1vN2hM8xY5aU6iC3dG4jO9zB',
          projectId: 'proj_456',
          freelancerName: 'John Doe'
        },
        {
          id: 'tx_004',
          type: 'deposit',
          amount: 10000.00,
          status: 'completed',
          description: 'USDC deposit from external wallet',
          timestamp: '2024-01-13T11:00:00Z',
          txHash: '7V2xLpQ8mTwR4eS9fH1nK6yA3dC2jM5uB8gZ1vN'
        },
        {
          id: 'tx_005',
          type: 'escrow_deposit',
          amount: -4500.00,
          status: 'pending',
          description: 'Escrow deposit for Mobile App Development',
          timestamp: '2024-01-12T10:30:00Z',
          projectId: 'proj_789',
          freelancerName: 'Sarah Johnson'
        },
        {
          id: 'tx_006',
          type: 'fee_payment',
          amount: -125.50,
          status: 'completed',
          description: 'TaskFi platform service fee',
          timestamp: '2024-01-11T15:45:00Z'
        }
      ];

      const mockEscrowProjects: EscrowProject[] = [
        {
          id: 'proj_123',
          title: 'E-commerce Website Development',
          freelancerName: 'Alice Smith',
          amount: 4500.00,
          status: 'active',
          deadline: '2024-02-15T23:59:59Z',
          milestones: [
            { title: 'Homepage Design', amount: 1500.00, status: 'completed' },
            { title: 'Product Pages', amount: 1500.00, status: 'pending' },
            { title: 'Payment Integration', amount: 1500.00, status: 'pending' }
          ]
        },
        {
          id: 'proj_789',
          title: 'Mobile App Development',
          freelancerName: 'Sarah Johnson',
          amount: 6000.00,
          status: 'active',
          deadline: '2024-03-01T23:59:59Z',
          milestones: [
            { title: 'UI/UX Design', amount: 2000.00, status: 'approved' },
            { title: 'Backend Development', amount: 2000.00, status: 'pending' },
            { title: 'Testing & Deployment', amount: 2000.00, status: 'pending' }
          ]
        },
        {
          id: 'proj_456',
          title: 'Smart Contract Audit',
          freelancerName: 'Mike Wilson',
          amount: 2250.00,
          status: 'disputed',
          deadline: '2024-01-20T23:59:59Z',
          milestones: [
            { title: 'Initial Audit', amount: 1125.00, status: 'completed' },
            { title: 'Final Report', amount: 1125.00, status: 'pending' }
          ]
        }
      ];

      setBalance(mockBalance);
      setTransactions(mockTransactions);
      setEscrowProjects(mockEscrowProjects);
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

  const handleDeposit = async () => {
    if (!depositAmount) {
      toast.error('Please enter a deposit amount');
      return;
    }

    const amount = parseFloat(depositAmount);
    if (amount <= 0) {
      toast.error('Invalid deposit amount');
      return;
    }

    setIsDepositing(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Add deposit transaction
      const newTransaction: Transaction = {
        id: `tx_${Date.now()}`,
        type: 'deposit',
        amount: amount,
        status: 'pending',
        description: depositMethod === 'crypto' ? 'USDC deposit from external wallet' : 'Deposit via credit card',
        timestamp: new Date().toISOString()
      };

      setTransactions(prev => [newTransaction, ...prev]);
      
      // Update balance immediately for demo (in real app, wait for confirmation)
      setBalance(prev => ({
        ...prev,
        available: prev.available + amount,
        total: prev.total + amount
      }));

      toast.success('Deposit initiated successfully');
      setDepositAmount('');
    } catch (error) {
      toast.error('Deposit failed');
    } finally {
      setIsDepositing(false);
    }
  };

  const releaseEscrow = async (projectId: string, milestoneIndex: number) => {
    try {
      const project = escrowProjects.find(p => p.id === projectId);
      if (!project) return;

      const milestone = project.milestones[milestoneIndex];
      if (milestone.status !== 'completed') {
        toast.error('Milestone must be completed before payment release');
        return;
      }

      // Update milestone status
      setEscrowProjects(prev => 
        prev.map(p => 
          p.id === projectId
            ? {
                ...p,
                milestones: p.milestones.map((m, i) => 
                  i === milestoneIndex ? { ...m, status: 'approved' as const } : m
                )
              }
            : p
        )
      );

      // Add payment transaction
      const newTransaction: Transaction = {
        id: `tx_${Date.now()}`,
        type: 'payment_sent',
        amount: -milestone.amount,
        status: 'completed',
        description: `Payment released for "${milestone.title}"`,
        timestamp: new Date().toISOString(),
        projectId: projectId,
        freelancerName: project.freelancerName
      };

      setTransactions(prev => [newTransaction, ...prev]);

      // Update balances
      setBalance(prev => ({
        ...prev,
        escrow: prev.escrow - milestone.amount,
        total: prev.total - milestone.amount
      }));

      toast.success('Payment released to freelancer');
    } catch (error) {
      toast.error('Failed to release payment');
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
    <div className="container mx-auto py-8 px-4 max-w-7xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Wallet</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage your funds, pay freelancers, and track project expenses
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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
              Ready to use for projects
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Escrow</CardTitle>
            <Shield className="h-4 w-4 text-blue-600" />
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

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="escrow">Escrow Management</TabsTrigger>
          <TabsTrigger value="transactions">Transaction History</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="h-5 w-5" />
                  Quick Actions
                </CardTitle>
                <CardDescription>
                  Add funds or manage your wallet
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button className="w-full">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Funds
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Add Funds to Wallet</DialogTitle>
                      <DialogDescription>
                        Deposit USDC to your TaskFi wallet
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="amount">Amount (USDC)</Label>
                        <Input
                          id="amount"
                          type="number"
                          placeholder="0.00"
                          value={depositAmount}
                          onChange={(e) => setDepositAmount(e.target.value)}
                          step="0.01"
                        />
                      </div>
                      <div>
                        <Label>Deposit Method</Label>
                        <div className="grid grid-cols-2 gap-3 mt-2">
                          <Button
                            variant={depositMethod === 'crypto' ? 'default' : 'outline'}
                            onClick={() => setDepositMethod('crypto')}
                            className="flex items-center gap-2"
                          >
                            <Wallet className="h-4 w-4" />
                            Crypto Wallet
                          </Button>
                          <Button
                            variant={depositMethod === 'card' ? 'default' : 'outline'}
                            onClick={() => setDepositMethod('card')}
                            className="flex items-center gap-2"
                          >
                            <CreditCard className="h-4 w-4" />
                            Credit Card
                          </Button>
                        </div>
                      </div>
                      <Button
                        onClick={handleDeposit}
                        disabled={isDepositing}
                        className="w-full"
                      >
                        {isDepositing ? 'Processing...' : 'Add Funds'}
                      </Button>
                      <div className="text-xs text-gray-500 p-3 bg-gray-50 rounded-md">
                        {depositMethod === 'crypto' ? (
                          <>
                            <p>• Send USDC to your wallet address</p>
                            <p>• Funds available after network confirmation</p>
                            <p>• No additional fees for crypto deposits</p>
                          </>
                        ) : (
                          <>
                            <p>• Credit card processing fee: 2.9%</p>
                            <p>• Funds available immediately</p>
                            <p>• Minimum deposit: $10</p>
                          </>
                        )}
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

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>
                  Your latest transactions and payments
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {transactions.slice(0, 5).map((transaction) => {
                    const isPositive = transaction.amount > 0;
                    const StatusIcon = statusIcons[transaction.status];
                    
                    return (
                      <div key={transaction.id} className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${
                          isPositive ? 'bg-green-100' : 'bg-red-100'
                        }`}>
                          {isPositive ? (
                            <TrendingUp className="h-3 w-3 text-green-600" />
                          ) : (
                            <TrendingDown className="h-3 w-3 text-red-600" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {transaction.description}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatDistanceToNow(new Date(transaction.timestamp), { addSuffix: true })}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className={`text-sm font-semibold ${
                            isPositive ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {isPositive ? '+' : ''}{formatAmount(transaction.amount)}
                          </p>
                          <StatusIcon className="h-3 w-3 ml-auto" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Escrow Management Tab */}
        <TabsContent value="escrow">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Active Escrow Projects</CardTitle>
                <CardDescription>
                  Manage payments for your active projects
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {escrowProjects.map((project) => (
                    <div key={project.id} className="border rounded-lg p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-semibold text-lg">{project.title}</h3>
                          <p className="text-gray-600">Freelancer: {project.freelancerName}</p>
                          <p className="text-sm text-gray-500">
                            Deadline: {new Date(project.deadline).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-lg">${project.amount.toLocaleString()}</p>
                          <Badge 
                            variant={project.status === 'active' ? 'default' : 
                                   project.status === 'completed' ? 'secondary' : 'destructive'}
                          >
                            {project.status}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="space-y-3">
                        <h4 className="font-medium">Milestones</h4>
                        {project.milestones.map((milestone, index) => (
                          <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                            <div>
                              <p className="font-medium">{milestone.title}</p>
                              <p className="text-sm text-gray-600">${milestone.amount.toLocaleString()}</p>
                            </div>
                            <div className="flex items-center gap-3">
                              <Badge 
                                variant={milestone.status === 'completed' ? 'default' : 
                                       milestone.status === 'approved' ? 'secondary' : 'outline'}
                              >
                                {milestone.status}
                              </Badge>
                              {milestone.status === 'completed' && (
                                <Button
                                  size="sm"
                                  onClick={() => releaseEscrow(project.id, index)}
                                >
                                  Release Payment
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Transaction History Tab */}
        <TabsContent value="transactions">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <History className="h-5 w-5" />
                  Transaction History
                </CardTitle>
                <Select value={filter} onValueChange={(value: any) => setFilter(value)}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Transactions</SelectItem>
                    <SelectItem value="deposit">Deposits</SelectItem>
                    <SelectItem value="payment_sent">Payments Sent</SelectItem>
                    <SelectItem value="escrow_deposit">Escrow Deposits</SelectItem>
                    <SelectItem value="escrow_refund">Escrow Refunds</SelectItem>
                    <SelectItem value="fee_payment">Platform Fees</SelectItem>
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
                            <p className="font-medium text-gray-900">
                              {transaction.description}
                            </p>
                            <div className="flex items-center gap-4 mt-1">
                              <p className="text-sm text-gray-500">
                                {formatDistanceToNow(new Date(transaction.timestamp), { addSuffix: true })}
                              </p>
                              {transaction.freelancerName && (
                                <Badge variant="outline" className="text-xs">
                                  {transaction.freelancerName}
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
        </TabsContent>
      </Tabs>
    </div>
  );
}