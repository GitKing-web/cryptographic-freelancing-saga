'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { useToast } from '@/hooks/use-toast'
import { 
  CreditCard, 
  TrendingUp, 
  DollarSign, 
  Users, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Shield,
  Eye,
  Search,
  Download,
  RefreshCw
} from 'lucide-react'

interface PlatformStats {
  totalVolume: number
  totalFees: number
  activeEscrow: number
  totalUsers: number
  monthlyGrowth: number
  disputeCount: number
}

interface AdminTransaction {
  id: string
  type: 'payment' | 'withdrawal' | 'deposit' | 'fee' | 'refund'
  amount: number
  fee: number
  status: 'completed' | 'pending' | 'failed' | 'disputed'
  date: string
  fromUser: string
  toUser: string
  jobTitle?: string
  transactionHash?: string
}

export default function AdminPaymentsPage() {
  const { data: session } = useSession()
  const { toast } = useToast()
  const [stats, setStats] = useState<PlatformStats>({
    totalVolume: 0,
    totalFees: 0,
    activeEscrow: 0,
    totalUsers: 0,
    monthlyGrowth: 0,
    disputeCount: 0
  })
  const [transactions, setTransactions] = useState<AdminTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')

  useEffect(() => {
    fetchAdminData()
  }, [])

  const fetchAdminData = async () => {
    setLoading(true)
    try {
      // Fetch platform stats
      const statsResponse = await fetch('/api/admin/payment-stats')
      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        setStats(statsData)
      }

      // Fetch all transactions for admin view
      const transactionsResponse = await fetch('/api/admin/transactions')
      if (transactionsResponse.ok) {
        const transactionsData = await transactionsResponse.json()
        setTransactions(transactionsData)
      }
    } catch (error) {
      console.error('Error fetching admin data:', error)
      toast({
        title: 'Error',
        description: 'Failed to load payment data',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleExportData = async () => {
    try {
      const response = await fetch('/api/admin/export-transactions')
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `transactions-${new Date().toISOString().split('T')[0]}.csv`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
        
        toast({
          title: 'Export Successful',
          description: 'Transaction data has been downloaded',
          variant: 'default'
        })
      }
    } catch (error) {
      toast({
        title: 'Export Failed',
        description: 'Please try again or contact support',
        variant: 'destructive'
      })
    }
  }

  const handleResolveDispute = async (transactionId: string, resolution: 'refund' | 'release') => {
    try {
      const response = await fetch('/api/admin/resolve-dispute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactionId, resolution })
      })

      if (response.ok) {
        toast({
          title: 'Dispute Resolved',
          description: `Transaction ${resolution} has been processed`,
          variant: 'default'
        })
        fetchAdminData() // Refresh data
      } else {
        throw new Error('Resolution failed')
      }
    } catch (error) {
      toast({
        title: 'Resolution Failed',
        description: 'Please try again or contact support',
        variant: 'destructive'
      })
    }
  }

  const getStatusBadge = (status: AdminTransaction['status']) => {
    const variants = {
      completed: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      failed: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      disputed: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
    }

    const icons = {
      completed: <CheckCircle className="h-3 w-3" />,
      pending: <RefreshCw className="h-3 w-3" />,
      failed: <XCircle className="h-3 w-3" />,
      disputed: <AlertTriangle className="h-3 w-3" />
    }

    return (
      <Badge className={`${variants[status]} border-0`}>
        {icons[status]}
        <span className="ml-1 capitalize">{status}</span>
      </Badge>
    )
  }

  const getTypeBadge = (type: AdminTransaction['type']) => {
    const colors = {
      payment: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      withdrawal: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      deposit: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      fee: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
      refund: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
    }

    return (
      <Badge className={`${colors[type]} border-0`}>
        {type.charAt(0).toUpperCase() + type.slice(1)}
      </Badge>
    )
  }

  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = transaction.fromUser.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.toUser.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (transaction.jobTitle && transaction.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesStatus = statusFilter === 'all' || transaction.status === statusFilter
    const matchesType = typeFilter === 'all' || transaction.type === typeFilter
    
    return matchesSearch && matchesStatus && matchesType
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Payment Administration</h1>
          <p className="text-muted-foreground">Monitor platform transactions and manage disputes</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={fetchAdminData} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={handleExportData}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Platform Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Volume</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalVolume.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Platform lifetime</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Fees</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">${stats.totalFees.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Revenue earned</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Escrow</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">${stats.activeEscrow.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">In escrow now</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
            <p className="text-xs text-muted-foreground">Registered users</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Growth</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">+{stats.monthlyGrowth}%</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Disputes</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.disputeCount}</div>
            <p className="text-xs text-muted-foreground">Needs attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Transactions Management */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>All Transactions</CardTitle>
              <CardDescription>Complete platform transaction history</CardDescription>
            </div>
          </div>
          
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search users, jobs, or transaction IDs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <select 
              className="px-3 py-2 border border-border rounded-md text-sm bg-background"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="disputed">Disputed</option>
            </select>
            <select 
              className="px-3 py-2 border border-border rounded-md text-sm bg-background"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="payment">Payment</option>
              <option value="withdrawal">Withdrawal</option>
              <option value="deposit">Deposit</option>
              <option value="fee">Fee</option>
              <option value="refund">Refund</option>
            </select>
          </div>
        </CardHeader>
        <CardContent>
          {filteredTransactions.length === 0 ? (
            <div className="text-center py-8">
              <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No transactions found</h3>
              <p className="text-muted-foreground">Try adjusting your search or filter criteria</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTransactions.map((transaction, index) => (
                <div key={transaction.id}>
                  <div className="flex items-center justify-between p-4 hover:bg-muted/50 rounded-lg transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <DollarSign className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium">{transaction.jobTitle || `${transaction.type} Transaction`}</h4>
                          {getTypeBadge(transaction.type)}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          From: {transaction.fromUser} → To: {transaction.toUser} • {transaction.date}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-semibold">${transaction.amount.toFixed(2)}</p>
                        {transaction.fee > 0 && (
                          <p className="text-xs text-muted-foreground">Fee: ${transaction.fee.toFixed(2)}</p>
                        )}
                        {getStatusBadge(transaction.status)}
                      </div>
                      <div className="flex gap-2">
                        {transaction.status === 'disputed' && (
                          <>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleResolveDispute(transaction.id, 'refund')}
                            >
                              Refund
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleResolveDispute(transaction.id, 'release')}
                            >
                              Release
                            </Button>
                          </>
                        )}
                        {transaction.transactionHash && (
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                  {index < filteredTransactions.length - 1 && <Separator />}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}