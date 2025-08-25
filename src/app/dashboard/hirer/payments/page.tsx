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
  TrendingDown, 
  DollarSign, 
  Clock, 
  CheckCircle, 
  XCircle,
  ArrowDownLeft,
  Wallet,
  Eye,
  Filter,
  Shield,
  AlertCircle
} from 'lucide-react'

interface PaymentTransaction {
  id: string
  jobTitle: string
  amount: number
  status: 'paid' | 'escrow' | 'released' | 'refunded'
  date: string
  freelancerName: string
  transactionHash?: string
  escrowReleaseDate?: string
}

interface HirerPaymentStats {
  totalSpent: number
  escrowAmount: number
  walletBalance: number
  activeJobs: number
}

export default function HirerPaymentsPage() {
  const { data: session } = useSession()
  const { toast } = useToast()
  const [stats, setStats] = useState<HirerPaymentStats>({
    totalSpent: 0,
    escrowAmount: 0,
    walletBalance: 0,
    activeJobs: 0
  })
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [depositAmount, setDepositAmount] = useState('')
  const [depositLoading, setDepositLoading] = useState(false)
  const [filter, setFilter] = useState<string>('all')

  useEffect(() => {
    fetchPaymentData()
  }, [])

  const fetchPaymentData = async () => {
    setLoading(true)
    try {
      // Fetch payment stats for hirer
      const statsResponse = await fetch('/api/payments/hirer-stats')
      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        setStats(statsData)
      }

      // Fetch payment transactions
      const transactionsResponse = await fetch('/api/payments/hirer-transactions')
      if (transactionsResponse.ok) {
        const transactionsData = await transactionsResponse.json()
        setTransactions(transactionsData)
      }
    } catch (error) {
      console.error('Error fetching payment data:', error)
      toast({
        title: 'Error',
        description: 'Failed to load payment data',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDeposit = async () => {
    if (!depositAmount || parseFloat(depositAmount) <= 0) {
      toast({
        title: 'Invalid Amount',
        description: 'Please enter a valid deposit amount',
        variant: 'destructive'
      })
      return
    }

    setDepositLoading(true)
    try {
      const response = await fetch('/api/payments/deposit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: parseFloat(depositAmount) })
      })

      if (response.ok) {
        toast({
          title: 'Deposit Successful',
          description: 'Funds have been added to your wallet',
          variant: 'default'
        })
        setDepositAmount('')
        fetchPaymentData() // Refresh data
      } else {
        throw new Error('Deposit failed')
      }
    } catch (error) {
      toast({
        title: 'Deposit Failed',
        description: 'Please try again or contact support',
        variant: 'destructive'
      })
    } finally {
      setDepositLoading(false)
    }
  }

  const handleReleaseEscrow = async (jobId: string) => {
    try {
      const response = await fetch('/api/payments/release-escrow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId })
      })

      if (response.ok) {
        toast({
          title: 'Escrow Released',
          description: 'Payment has been released to the freelancer',
          variant: 'default'
        })
        fetchPaymentData() // Refresh data
      } else {
        throw new Error('Escrow release failed')
      }
    } catch (error) {
      toast({
        title: 'Release Failed',
        description: 'Please try again or contact support',
        variant: 'destructive'
      })
    }
  }

  const getStatusBadge = (status: PaymentTransaction['status']) => {
    const variants = {
      paid: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      escrow: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      released: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      refunded: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
    }

    const icons = {
      paid: <CheckCircle className="h-3 w-3" />,
      escrow: <Shield className="h-3 w-3" />,
      released: <ArrowDownLeft className="h-3 w-3" />,
      refunded: <XCircle className="h-3 w-3" />
    }

    return (
      <Badge className={`${variants[status]} border-0`}>
        {icons[status]}
        <span className="ml-1 capitalize">{status}</span>
      </Badge>
    )
  }

  const filteredTransactions = transactions.filter(transaction => 
    filter === 'all' || transaction.status === filter
  )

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
      <div>
        <h1 className="text-3xl font-bold">Payment Management</h1>
        <p className="text-muted-foreground">Manage project payments and escrow funds</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalSpent.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">All time spending</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Wallet Balance</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">${stats.walletBalance.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Available to spend</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Escrow Amount</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">${stats.escrowAmount.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Funds in escrow</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Jobs</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeJobs}</div>
            <p className="text-xs text-muted-foreground">Currently ongoing</p>
          </CardContent>
        </Card>
      </div>

      {/* Deposit Funds Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowDownLeft className="h-5 w-5" />
            Add Funds
          </CardTitle>
          <CardDescription>
            Deposit USDC to your TaskFi wallet for hiring freelancers
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <Input
                type="number"
                placeholder="Enter amount"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                step="0.01"
              />
            </div>
            <Button 
              onClick={handleDeposit}
              disabled={depositLoading || !depositAmount || parseFloat(depositAmount) <= 0}
              loading={depositLoading}
            >
              <Wallet className="h-4 w-4 mr-2" />
              Deposit
            </Button>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <AlertCircle className="h-4 w-4" />
            <span>Funds will be transferred from your connected Solana wallet</span>
          </div>
        </CardContent>
      </Card>

      {/* Payment History */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Payment History</CardTitle>
              <CardDescription>All your project payments and escrow transactions</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <select 
                className="px-3 py-1 border border-border rounded-md text-sm bg-background"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">All</option>
                <option value="paid">Paid</option>
                <option value="escrow">In Escrow</option>
                <option value="released">Released</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredTransactions.length === 0 ? (
            <div className="text-center py-8">
              <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No payments yet</h3>
              <p className="text-muted-foreground">Your payment history will appear here once you hire freelancers</p>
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
                        <h4 className="font-medium">{transaction.jobTitle}</h4>
                        <p className="text-sm text-muted-foreground">
                          Freelancer: {transaction.freelancerName} • {transaction.date}
                        </p>
                        {transaction.escrowReleaseDate && transaction.status === 'escrow' && (
                          <p className="text-xs text-orange-600">
                            Auto-release: {transaction.escrowReleaseDate}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-semibold">${transaction.amount.toFixed(2)}</p>
                        {getStatusBadge(transaction.status)}
                      </div>
                      <div className="flex gap-2">
                        {transaction.status === 'escrow' && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleReleaseEscrow(transaction.id)}
                          >
                            Release
                          </Button>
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