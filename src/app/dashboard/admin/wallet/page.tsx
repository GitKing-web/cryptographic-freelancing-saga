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
import { 
  Wallet, 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Eye, 
  EyeOff,
  Shield,
  History,
  AlertTriangle,
  Download,
  Upload,
  PieChart,
  BarChart3,
  Clock,
  CheckCircle,
  XCircle,
  ExternalLink,
  Copy,
  Users,
  Building,
  CreditCard
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface TreasuryBalance {
  totalBalance: number;
  availableFunds: number;
  escrowFunds: number;
  feesCollected: number;
  pendingWithdrawals: number;
  reserves: number;
}

interface PlatformMetrics {
  totalUsers: number;
  activeProjects: number;
  completedProjects: number;
  totalVolumeProcessed: number;
  monthlyRevenue: number;
  growthRate: number;
}

interface AdminTransaction {
  id: string;
  type: 'fee_collection' | 'escrow_deposit' | 'escrow_release' | 'withdrawal_processing' | 'platform_expense' | 'reserve_deposit';
  amount: number;
  status: 'completed' | 'pending' | 'failed';
  description: string;
  timestamp: string;
  txHash?: string;
  userId?: string;
  projectId?: string;
  category: 'revenue' | 'expense' | 'transfer' | 'reserve';
}

interface UserBalance {
  userId: string;
  username: string;
  userType: 'freelancer' | 'hirer';
  totalBalance: number;
  availableBalance: number;
  escrowBalance: number;
  lastActivity: string;
  status: 'active' | 'suspended' | 'pending_verification';
}

const statusColors = {
  completed: 'bg-green-100 text-green-800',
  pending: 'bg-yellow-100 text-yellow-800',
  failed: 'bg-red-100 text-red-800'
};

const categoryColors = {
  revenue: 'text-green-600',
  expense: 'text-red-600',
  transfer: 'text-blue-600',
  reserve: 'text-purple-600'
};

export default function AdminWallet() {
  const { publicKey } = useWallet();
  
  const [treasury, setTreasury] = useState<TreasuryBalance>({
    totalBalance: 0,
    availableFunds: 0,
    escrowFunds: 0,
    feesCollected: 0,
    pendingWithdrawals: 0,
    reserves: 0
  });

  const [metrics, setMetrics] = useState<PlatformMetrics>({
    totalUsers: 0,
    activeProjects: 0,
    completedProjects: 0,
    totalVolumeProcessed: 0,
    monthlyRevenue: 0,
    growthRate: 0
  });

  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [userBalances, setUserBalances] = useState<UserBalance[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<AdminTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showSensitive, setShowSensitive] = useState(false);
  const [filter, setFilter] = useState<'all' | 'fee_collection' | 'escrow_deposit' | 'escrow_release' | 'withdrawal_processing' | 'platform_expense' | 'reserve_deposit'>('all');

  useEffect(() => {
    loadTreasuryData();
  }, []);

  useEffect(() => {
    filterTransactions();
  }, [transactions, filter]);

  const loadTreasuryData = async () => {
    setIsLoading(true);
    try {
      // Mock data for demonstration
      const mockTreasury: TreasuryBalance = {
        totalBalance: 2845672.50,
        availableFunds: 1256789.25,
        escrowFunds: 987543.75,
        feesCollected: 458672.25,
        pendingWithdrawals: 89456.50,
        reserves: 53210.75
      };

      const mockMetrics: PlatformMetrics = {
        totalUsers: 12847,
        activeProjects: 1204,
        completedProjects: 8932,
        totalVolumeProcessed: 15672843.50,
        monthlyRevenue: 234567.89,
        growthRate: 12.5
      };

      const mockTransactions: AdminTransaction[] = [
        {
          id: 'tx_admin_001',
          type: 'fee_collection',
          amount: 2500.00,
          status: 'completed',
          description: 'Platform service fees collected from completed projects',
          timestamp: '2024-01-15T14:30:00Z',
          txHash: '8K5pLm9fGvNbT3yU2cS4kJ8iL7wE1hD9mZ5nA6v',
          category: 'revenue'
        },
        {
          id: 'tx_admin_002',
          type: 'escrow_release',
          amount: 15000.00,
          status: 'completed',
          description: 'Escrow funds released to freelancer for project completion',
          timestamp: '2024-01-15T12:15:00Z',
          txHash: '3M7aXpR2fGvNbT9yU4cS6kJ3iL8wE5hD7mZ2nA9v',
          projectId: 'proj_456',
          category: 'transfer'
        },
        {
          id: 'tx_admin_003',
          type: 'withdrawal_processing',
          amount: -7500.00,
          status: 'pending',
          description: 'Processing user withdrawal request',
          timestamp: '2024-01-15T11:45:00Z',
          userId: 'user_789',
          category: 'transfer'
        },
        {
          id: 'tx_admin_004',
          type: 'platform_expense',
          amount: -12000.00,
          status: 'completed',
          description: 'Monthly server infrastructure costs',
          timestamp: '2024-01-15T09:00:00Z',
          txHash: '5F9bKpL6sQwE4tR7vN3hM2xY8aU1iC9dG5jO3zB',
          category: 'expense'
        },
        {
          id: 'tx_admin_005',
          type: 'escrow_deposit',
          amount: 25000.00,
          status: 'completed',
          description: 'Escrow deposit for new project milestone',
          timestamp: '2024-01-14T16:30:00Z',
          txHash: '7V4xLpQ5mTwR8eS3fH9nK4yA6dC8jM2uB7gZ4vN',
          projectId: 'proj_123',
          category: 'transfer'
        },
        {
          id: 'tx_admin_006',
          type: 'reserve_deposit',
          amount: 50000.00,
          status: 'completed',
          description: 'Transfer to platform reserves for operational security',
          timestamp: '2024-01-14T10:00:00Z',
          txHash: '2Q8mYnK7jPwL5fG3tS6bH9aE4cR1xM5oU8dV2iN',
          category: 'reserve'
        }
      ];

      const mockUserBalances: UserBalance[] = [
        {
          userId: 'user_001',
          username: 'alice_developer',
          userType: 'freelancer',
          totalBalance: 15750.25,
          availableBalance: 12500.25,
          escrowBalance: 3250.00,
          lastActivity: '2024-01-15T10:30:00Z',
          status: 'active'
        },
        {
          userId: 'user_002',
          username: 'techcorp_hiring',
          userType: 'hirer',
          totalBalance: 28950.75,
          availableBalance: 18950.75,
          escrowBalance: 10000.00,
          lastActivity: '2024-01-15T09:15:00Z',
          status: 'active'
        },
        {
          userId: 'user_003',
          username: 'john_designer',
          userType: 'freelancer',
          totalBalance: 8200.50,
          availableBalance: 8200.50,
          escrowBalance: 0,
          lastActivity: '2024-01-14T16:45:00Z',
          status: 'active'
        },
        {
          userId: 'user_004',
          username: 'startup_xyz',
          userType: 'hirer',
          totalBalance: 5500.00,
          availableBalance: 2500.00,
          escrowBalance: 3000.00,
          lastActivity: '2024-01-14T14:20:00Z',
          status: 'pending_verification'
        },
        {
          userId: 'user_005',
          username: 'sarah_blockchain',
          userType: 'freelancer',
          totalBalance: 0.00,
          availableBalance: 0.00,
          escrowBalance: 0.00,
          lastActivity: '2024-01-10T08:30:00Z',
          status: 'suspended'
        }
      ];

      setTreasury(mockTreasury);
      setMetrics(mockMetrics);
      setTransactions(mockTransactions);
      setUserBalances(mockUserBalances);
    } catch (error) {
      console.error('Failed to load treasury data:', error);
      toast.error('Failed to load treasury data');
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

  const formatLargeAmount = (amount: number) => {
    if (amount >= 1000000) {
      return `$${(amount / 1000000).toFixed(2)}M`;
    } else if (amount >= 1000) {
      return `$${(amount / 1000).toFixed(1)}K`;
    }
    return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-7xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Treasury Management</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Monitor platform finances, user balances, and treasury operations
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => setShowSensitive(!showSensitive)}
            className="flex items-center gap-2"
          >
            {showSensitive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {showSensitive ? 'Hide' : 'Show'} Amounts
          </Button>
        </div>
      </div>

      {/* Treasury Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Treasury</CardTitle>
            <Shield className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {showSensitive ? formatLargeAmount(treasury.totalBalance) : '•••••••'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Total platform funds
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Funds</CardTitle>
            <Wallet className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {showSensitive ? formatLargeAmount(treasury.availableFunds) : '•••••••'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Liquid operational funds
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Escrow Funds</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {showSensitive ? formatLargeAmount(treasury.escrowFunds) : '•••••••'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Held for active projects
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fees Collected</CardTitle>
            <DollarSign className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {showSensitive ? formatLargeAmount(treasury.feesCollected) : '•••••••'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Platform service fees
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Withdrawals</CardTitle>
            <Download className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {showSensitive ? formatLargeAmount(treasury.pendingWithdrawals) : '•••••••'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Awaiting processing
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Platform Reserves</CardTitle>
            <Shield className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {showSensitive ? formatLargeAmount(treasury.reserves) : '•••••••'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Emergency reserves
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Platform Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalUsers.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Registered users
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
            <Building className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.activeProjects.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Currently active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {showSensitive ? formatLargeAmount(metrics.monthlyRevenue) : '•••••••'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              This month's revenue
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Growth Rate</CardTitle>
            <BarChart3 className="h-4 w-4 text-cyan-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-cyan-600">+{metrics.growthRate}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              Month over month
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="transactions" className="space-y-6">
        <TabsList>
          <TabsTrigger value="transactions">Treasury Transactions</TabsTrigger>
          <TabsTrigger value="user-balances">User Balances</TabsTrigger>
          <TabsTrigger value="analytics">Financial Analytics</TabsTrigger>
        </TabsList>

        {/* Treasury Transactions */}
        <TabsContent value="transactions">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <History className="h-5 w-5" />
                  Treasury Transaction History
                </CardTitle>
                <Select value={filter} onValueChange={(value: any) => setFilter(value)}>
                  <SelectTrigger className="w-64">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Transactions</SelectItem>
                    <SelectItem value="fee_collection">Fee Collections</SelectItem>
                    <SelectItem value="escrow_deposit">Escrow Deposits</SelectItem>
                    <SelectItem value="escrow_release">Escrow Releases</SelectItem>
                    <SelectItem value="withdrawal_processing">Withdrawal Processing</SelectItem>
                    <SelectItem value="platform_expense">Platform Expenses</SelectItem>
                    <SelectItem value="reserve_deposit">Reserve Deposits</SelectItem>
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
                ) : (
                  filteredTransactions.map((transaction) => {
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
                              <Badge 
                                variant="outline" 
                                className={`text-xs ${categoryColors[transaction.category]}`}
                              >
                                {transaction.category}
                              </Badge>
                              {transaction.userId && (
                                <Badge variant="outline" className="text-xs">
                                  User: {transaction.userId}
                                </Badge>
                              )}
                              {transaction.projectId && (
                                <Badge variant="outline" className="text-xs">
                                  Project: {transaction.projectId}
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
                              {showSensitive ? (
                                `${isPositive ? '+' : ''}${formatAmount(transaction.amount)}`
                              ) : (
                                '••••••'
                              )}
                            </p>
                            <Badge 
                              variant="secondary" 
                              className={`text-xs ${statusColors[transaction.status]}`}
                            >
                              {transaction.status}
                            </Badge>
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

        {/* User Balances */}
        <TabsContent value="user-balances">
          <Card>
            <CardHeader>
              <CardTitle>User Balance Overview</CardTitle>
              <CardDescription>
                Monitor individual user account balances and status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {userBalances.map((user) => (
                  <div
                    key={user.userId}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-full ${
                        user.userType === 'freelancer' ? 'bg-blue-100' : 'bg-green-100'
                      }`}>
                        {user.userType === 'freelancer' ? (
                          <Users className="h-4 w-4 text-blue-600" />
                        ) : (
                          <Building className="h-4 w-4 text-green-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{user.username}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {user.userType}
                          </Badge>
                          <Badge 
                            variant={user.status === 'active' ? 'default' : 
                                   user.status === 'pending_verification' ? 'secondary' : 'destructive'}
                            className="text-xs"
                          >
                            {user.status.replace('_', ' ')}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            Last activity: {formatDistanceToNow(new Date(user.lastActivity), { addSuffix: true })}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="font-semibold">
                        {showSensitive ? formatAmount(user.totalBalance) : '••••••'}
                      </p>
                      <div className="text-xs text-gray-500">
                        <span>Available: {showSensitive ? formatAmount(user.availableBalance) : '••••'}</span>
                        {user.escrowBalance > 0 && (
                          <span className="ml-2">Escrow: {showSensitive ? formatAmount(user.escrowBalance) : '••••'}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Financial Analytics */}
        <TabsContent value="analytics">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Breakdown</CardTitle>
                <CardDescription>
                  Platform revenue sources and distribution
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Transaction Fees (5%)</span>
                    <span className="font-semibold">
                      {showSensitive ? '$187,450' : '••••••'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Premium Subscriptions</span>
                    <span className="font-semibold">
                      {showSensitive ? '$25,890' : '••••••'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Dispute Resolution Fees</span>
                    <span className="font-semibold">
                      {showSensitive ? '$12,450' : '••••••'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Featured Listing Fees</span>
                    <span className="font-semibold">
                      {showSensitive ? '$8,777' : '••••••'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Platform Health Metrics</CardTitle>
                <CardDescription>
                  Key financial and operational indicators
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Average Transaction Size</span>
                    <span className="font-semibold">
                      {showSensitive ? '$2,450' : '••••••'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Total Volume Processed</span>
                    <span className="font-semibold">
                      {showSensitive ? '$15.6M' : '••••••'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Average Project Value</span>
                    <span className="font-semibold">
                      {showSensitive ? '$3,750' : '••••••'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Dispute Rate</span>
                    <span className="font-semibold text-green-600">2.1%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}