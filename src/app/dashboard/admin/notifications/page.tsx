'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { 
  Bell, 
  BellOff, 
  Check, 
  CheckCheck, 
  Trash2, 
  Filter,
  Shield,
  AlertTriangle,
  DollarSign,
  Users,
  Server,
  Activity,
  Flag,
  Clock,
  Database,
  TrendingUp
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Notification {
  id: string;
  type: 'security' | 'system' | 'user_report' | 'transaction' | 'maintenance' | 'analytics' | 'dispute';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  actionUrl?: string;
  metadata?: {
    userId?: string;
    transactionId?: string;
    amount?: number;
    errorCount?: number;
    affectedUsers?: number;
    severity?: string;
  };
}

const notificationIcons = {
  security: Shield,
  system: Server,
  user_report: Flag,
  transaction: DollarSign,
  maintenance: Activity,
  analytics: TrendingUp,
  dispute: AlertTriangle
};

const priorityColors = {
  low: 'bg-gray-100 border-gray-300',
  medium: 'bg-blue-50 border-blue-300',
  high: 'bg-orange-50 border-orange-300',
  critical: 'bg-red-50 border-red-300'
};

const priorityBadgeColors = {
  low: 'bg-gray-100 text-gray-800',
  medium: 'bg-blue-100 text-blue-800',
  high: 'bg-orange-100 text-orange-800',
  critical: 'bg-red-100 text-red-800'
};

export default function AdminNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread' | 'security' | 'system' | 'user_report' | 'transaction' | 'maintenance' | 'analytics' | 'dispute' | 'critical'>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  useEffect(() => {
    filterNotifications();
  }, [notifications, filter]);

  const loadNotifications = async () => {
    setIsLoading(true);
    try {
      // Mock data for demonstration
      const mockNotifications: Notification[] = [
        {
          id: '1',
          type: 'security',
          title: 'Multiple Failed Login Attempts',
          message: 'User account "hacker@example.com" has 15 failed login attempts in the last hour. Account temporarily locked.',
          isRead: false,
          createdAt: '2024-01-15T12:30:00Z',
          priority: 'critical',
          actionUrl: '/dashboard/admin/security/alerts',
          metadata: {
            userId: 'user_123',
            errorCount: 15
          }
        },
        {
          id: '2',
          type: 'transaction',
          title: 'Large Transaction Alert',
          message: 'High-value transaction of $50,000 USDC detected. Transaction ID: tx_456789 requires review.',
          isRead: false,
          createdAt: '2024-01-15T11:45:00Z',
          priority: 'high',
          actionUrl: '/dashboard/admin/transactions/tx_456789',
          metadata: {
            transactionId: 'tx_456789',
            amount: 50000
          }
        },
        {
          id: '3',
          type: 'user_report',
          title: 'New User Report',
          message: 'User "victim@example.com" has reported "scammer@fake.com" for fraudulent activity on project #789.',
          isRead: false,
          createdAt: '2024-01-15T10:20:00Z',
          priority: 'high',
          actionUrl: '/dashboard/admin/reports/rpt_123',
          metadata: {
            userId: 'user_456'
          }
        },
        {
          id: '4',
          type: 'system',
          title: 'Database Performance Alert',
          message: 'Database query response time has increased by 300% in the last 30 minutes. 1,250 users affected.',
          isRead: true,
          createdAt: '2024-01-15T09:30:00Z',
          priority: 'critical',
          actionUrl: '/dashboard/admin/system/performance',
          metadata: {
            affectedUsers: 1250,
            severity: 'critical'
          }
        },
        {
          id: '5',
          type: 'dispute',
          title: 'Escalated Payment Dispute',
          message: 'Payment dispute between "client@company.com" and "freelancer@example.com" requires admin intervention.',
          isRead: false,
          createdAt: '2024-01-14T16:15:00Z',
          priority: 'high',
          actionUrl: '/dashboard/admin/disputes/disp_789',
          metadata: {
            amount: 5000
          }
        },
        {
          id: '6',
          type: 'analytics',
          title: 'Platform Growth Milestone',
          message: 'TaskFi has reached 10,000 active users! Platform revenue increased by 25% this month.',
          isRead: true,
          createdAt: '2024-01-14T14:00:00Z',
          priority: 'medium',
          actionUrl: '/dashboard/admin/analytics'
        },
        {
          id: '7',
          type: 'maintenance',
          title: 'Scheduled Maintenance Complete',
          message: 'Database optimization completed successfully. Platform downtime: 5 minutes. All systems operational.',
          isRead: true,
          createdAt: '2024-01-14T08:00:00Z',
          priority: 'low'
        },
        {
          id: '8',
          type: 'system',
          title: 'API Rate Limit Exceeded',
          message: 'User API key "ak_789456" has exceeded rate limits. 500+ requests in 1 minute detected.',
          isRead: false,
          createdAt: '2024-01-13T22:30:00Z',
          priority: 'medium',
          actionUrl: '/dashboard/admin/api/limits'
        }
      ];
      
      setNotifications(mockNotifications);
    } catch (error) {
      console.error('Failed to load admin notifications:', error);
      toast.error('Failed to load admin notifications');
    } finally {
      setIsLoading(false);
    }
  };

  const filterNotifications = () => {
    let filtered = notifications;

    if (filter === 'unread') {
      filtered = notifications.filter(n => !n.isRead);
    } else if (filter === 'critical') {
      filtered = notifications.filter(n => n.priority === 'critical');
    } else if (filter !== 'all') {
      filtered = notifications.filter(n => n.type === filter);
    }

    setFilteredNotifications(filtered);
  };

  const markAsRead = async (notificationId: string) => {
    try {
      setNotifications(prev => 
        prev.map(n => 
          n.id === notificationId ? { ...n, isRead: true } : n
        )
      );
      
      await fetch(`/api/admin/notifications/${notificationId}/read`, {
        method: 'POST'
      });
    } catch (error) {
      toast.error('Failed to mark notification as read');
    }
  };

  const markAllAsRead = async () => {
    try {
      setNotifications(prev => 
        prev.map(n => ({ ...n, isRead: true }))
      );
      
      await fetch('/api/admin/notifications/mark-all-read', {
        method: 'POST'
      });
      
      toast.success('All notifications marked as read');
    } catch (error) {
      toast.error('Failed to mark all notifications as read');
    }
  };

  const deleteNotification = async (notificationId: string) => {
    try {
      setNotifications(prev => 
        prev.filter(n => n.id !== notificationId)
      );
      
      await fetch(`/api/admin/notifications/${notificationId}`, {
        method: 'DELETE'
      });
      
      toast.success('Notification deleted');
    } catch (error) {
      toast.error('Failed to delete notification');
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      markAsRead(notification.id);
    }
    
    if (notification.actionUrl) {
      window.location.href = notification.actionUrl;
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;
  const criticalCount = notifications.filter(n => n.priority === 'critical' && !n.isRead).length;

  return (
    <div className="container mx-auto py-8 px-4 max-w-5xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Notifications</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Monitor system alerts, security events, and platform activities
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={markAllAsRead} disabled={unreadCount === 0}>
            <CheckCheck className="h-4 w-4 mr-2" />
            Mark All Read
          </Button>
          <Badge variant="secondary" className="px-3 py-1">
            {unreadCount} unread
          </Badge>
          {criticalCount > 0 && (
            <Badge variant="destructive" className="px-3 py-1">
              {criticalCount} critical
            </Badge>
          )}
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filter Notifications
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <Select value={filter} onValueChange={(value: any) => setFilter(value)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Notifications</SelectItem>
              <SelectItem value="unread">Unread Only</SelectItem>
              <SelectItem value="critical">Critical Only</SelectItem>
              <SelectItem value="security">Security Alerts</SelectItem>
              <SelectItem value="system">System Events</SelectItem>
              <SelectItem value="user_report">User Reports</SelectItem>
              <SelectItem value="transaction">Transactions</SelectItem>
              <SelectItem value="dispute">Disputes</SelectItem>
              <SelectItem value="maintenance">Maintenance</SelectItem>
              <SelectItem value="analytics">Analytics</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <BellOff className="h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                No notifications
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-center">
                {filter === 'unread' 
                  ? 'You have no unread notifications'
                  : filter === 'critical'
                  ? 'No critical notifications at this time'
                  : 'You have no notifications matching the current filter'
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredNotifications.map((notification) => {
            const Icon = notificationIcons[notification.type];
            
            return (
              <Card 
                key={notification.id} 
                className={`cursor-pointer transition-all hover:shadow-md ${
                  !notification.isRead ? 'border-l-4 border-l-blue-500 bg-blue-50/50' : ''
                } ${priorityColors[notification.priority]} ${
                  notification.priority === 'critical' ? 'ring-2 ring-red-200' : ''
                }`}
                onClick={() => handleNotificationClick(notification)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className={`p-2 rounded-full ${
                      notification.type === 'security' ? 'bg-red-100 text-red-600' :
                      notification.type === 'system' ? 'bg-blue-100 text-blue-600' :
                      notification.type === 'user_report' ? 'bg-orange-100 text-orange-600' :
                      notification.type === 'transaction' ? 'bg-green-100 text-green-600' :
                      notification.type === 'dispute' ? 'bg-purple-100 text-purple-600' :
                      notification.type === 'analytics' ? 'bg-cyan-100 text-cyan-600' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className={`font-semibold text-gray-900 dark:text-white ${
                              !notification.isRead ? 'font-bold' : ''
                            }`}>
                              {notification.title}
                            </h3>
                            <Badge 
                              className={`text-xs ${priorityBadgeColors[notification.priority]}`}
                              variant="secondary"
                            >
                              {notification.priority.toUpperCase()}
                            </Badge>
                          </div>
                          <p className="text-gray-600 dark:text-gray-400 mt-1">
                            {notification.message}
                          </p>
                          
                          {notification.metadata && (
                            <div className="flex flex-wrap gap-2 mt-2">
                              {notification.metadata.userId && (
                                <Badge variant="outline" className="text-xs">
                                  User: {notification.metadata.userId}
                                </Badge>
                              )}
                              {notification.metadata.transactionId && (
                                <Badge variant="outline" className="text-xs">
                                  TX: {notification.metadata.transactionId}
                                </Badge>
                              )}
                              {notification.metadata.amount && (
                                <Badge variant="outline" className="text-xs text-green-600">
                                  ${notification.metadata.amount.toLocaleString()} USDC
                                </Badge>
                              )}
                              {notification.metadata.errorCount && (
                                <Badge variant="outline" className="text-xs text-red-600">
                                  {notification.metadata.errorCount} errors
                                </Badge>
                              )}
                              {notification.metadata.affectedUsers && (
                                <Badge variant="outline" className="text-xs text-orange-600">
                                  {notification.metadata.affectedUsers} users affected
                                </Badge>
                              )}
                            </div>
                          )}
                          
                          <div className="flex items-center gap-2 mt-3 text-sm text-gray-500">
                            <Clock className="h-4 w-4" />
                            {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2 ml-4">
                          {!notification.isRead && (
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          )}
                          {notification.priority === 'critical' && (
                            <AlertTriangle className="h-4 w-4 text-red-500" />
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteNotification(notification.id);
                            }}
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Quick Actions & Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Access administrative tools and settings
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" className="flex items-center gap-2 text-sm">
                <Shield className="h-4 w-4" />
                Security Center
              </Button>
              <Button variant="outline" className="flex items-center gap-2 text-sm">
                <Server className="h-4 w-4" />
                System Status
              </Button>
              <Button variant="outline" className="flex items-center gap-2 text-sm">
                <Users className="h-4 w-4" />
                User Management
              </Button>
              <Button variant="outline" className="flex items-center gap-2 text-sm">
                <Activity className="h-4 w-4" />
                Platform Settings
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notification Statistics</CardTitle>
            <CardDescription>
              Current notification breakdown
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Critical Alerts</span>
                <Badge variant="destructive">{notifications.filter(n => n.priority === 'critical').length}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Security Events</span>
                <Badge variant="outline">{notifications.filter(n => n.type === 'security').length}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">User Reports</span>
                <Badge variant="outline">{notifications.filter(n => n.type === 'user_report').length}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">System Events</span>
                <Badge variant="outline">{notifications.filter(n => n.type === 'system').length}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}