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
  Users,
  MessageSquare,
  DollarSign,
  AlertTriangle,
  Info,
  Star,
  Clock,
  FileText,
  Calendar
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Notification {
  id: string;
  type: 'proposal' | 'application' | 'message' | 'payment' | 'system' | 'milestone' | 'project_update';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  priority: 'low' | 'medium' | 'high';
  actionUrl?: string;
  metadata?: {
    projectId?: string;
    freelancerName?: string;
    proposalCount?: number;
    amount?: number;
    milestoneTitle?: string;
  };
}

const notificationIcons = {
  proposal: FileText,
  application: Users,
  message: MessageSquare,
  payment: DollarSign,
  system: AlertTriangle,
  milestone: Calendar,
  project_update: Info
};

const priorityColors = {
  low: 'bg-gray-100 border-gray-300',
  medium: 'bg-blue-50 border-blue-300',
  high: 'bg-red-50 border-red-300'
};

export default function HirerNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread' | 'proposal' | 'application' | 'message' | 'payment' | 'system' | 'milestone' | 'project_update'>('all');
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
          type: 'proposal',
          title: 'New Proposal Received',
          message: 'Alice Smith has submitted a proposal for your "E-commerce Website Development" project. Budget: $4,500',
          isRead: false,
          createdAt: '2024-01-15T11:30:00Z',
          priority: 'high',
          actionUrl: '/dashboard/hirer/projects/123/proposals',
          metadata: {
            projectId: '123',
            freelancerName: 'Alice Smith'
          }
        },
        {
          id: '2',
          type: 'application',
          title: 'Multiple Proposals Received',
          message: 'You have received 5 new proposals for your Mobile App Development project.',
          isRead: false,
          createdAt: '2024-01-15T10:15:00Z',
          priority: 'medium',
          actionUrl: '/dashboard/hirer/projects/456/proposals',
          metadata: {
            projectId: '456',
            proposalCount: 5
          }
        },
        {
          id: '3',
          type: 'message',
          title: 'New Message from Freelancer',
          message: 'John Doe has sent you a message about the Logo Design project milestone.',
          isRead: false,
          createdAt: '2024-01-15T09:45:00Z',
          priority: 'medium',
          actionUrl: '/dashboard/messages/789',
          metadata: {
            freelancerName: 'John Doe'
          }
        },
        {
          id: '4',
          type: 'milestone',
          title: 'Milestone Completed',
          message: 'Sarah Johnson has completed the "Homepage Design" milestone for the Website Redesign project.',
          isRead: true,
          createdAt: '2024-01-14T16:20:00Z',
          priority: 'high',
          actionUrl: '/dashboard/hirer/projects/789/milestones',
          metadata: {
            freelancerName: 'Sarah Johnson',
            milestoneTitle: 'Homepage Design'
          }
        },
        {
          id: '5',
          type: 'payment',
          title: 'Payment Required',
          message: 'Payment of $2,000 USDC is due for the completed "Database Setup" milestone.',
          isRead: false,
          createdAt: '2024-01-14T14:30:00Z',
          priority: 'high',
          actionUrl: '/dashboard/hirer/payments',
          metadata: {
            amount: 2000,
            milestoneTitle: 'Database Setup'
          }
        },
        {
          id: '6',
          type: 'project_update',
          title: 'Project Deadline Approaching',
          message: 'The "Mobile App Development" project deadline is in 3 days. Consider checking project progress.',
          isRead: true,
          createdAt: '2024-01-14T12:00:00Z',
          priority: 'medium',
          actionUrl: '/dashboard/hirer/projects/456'
        },
        {
          id: '7',
          type: 'system',
          title: 'Account Verification Complete',
          message: 'Your business account has been verified. You can now post unlimited projects and access premium features.',
          isRead: true,
          createdAt: '2024-01-13T10:00:00Z',
          priority: 'low'
        }
      ];
      
      setNotifications(mockNotifications);
    } catch (error) {
      console.error('Failed to load notifications:', error);
      toast.error('Failed to load notifications');
    } finally {
      setIsLoading(false);
    }
  };

  const filterNotifications = () => {
    let filtered = notifications;

    if (filter === 'unread') {
      filtered = notifications.filter(n => !n.isRead);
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
      
      await fetch(`/api/notifications/${notificationId}/read`, {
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
      
      await fetch('/api/notifications/mark-all-read', {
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
      
      await fetch(`/api/notifications/${notificationId}`, {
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

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Notifications</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Stay updated with your project activities and freelancer communications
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
              <SelectItem value="proposal">Proposals</SelectItem>
              <SelectItem value="application">Applications</SelectItem>
              <SelectItem value="message">Messages</SelectItem>
              <SelectItem value="payment">Payments</SelectItem>
              <SelectItem value="milestone">Milestones</SelectItem>
              <SelectItem value="project_update">Project Updates</SelectItem>
              <SelectItem value="system">System</SelectItem>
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
                  : 'You have no notifications at this time'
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
                } ${priorityColors[notification.priority]}`}
                onClick={() => handleNotificationClick(notification)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className={`p-2 rounded-full ${
                      notification.type === 'payment' ? 'bg-green-100 text-green-600' :
                      notification.type === 'proposal' ? 'bg-blue-100 text-blue-600' :
                      notification.type === 'application' ? 'bg-purple-100 text-purple-600' :
                      notification.type === 'message' ? 'bg-indigo-100 text-indigo-600' :
                      notification.type === 'milestone' ? 'bg-orange-100 text-orange-600' :
                      notification.type === 'project_update' ? 'bg-cyan-100 text-cyan-600' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className={`font-semibold text-gray-900 dark:text-white ${
                            !notification.isRead ? 'font-bold' : ''
                          }`}>
                            {notification.title}
                          </h3>
                          <p className="text-gray-600 dark:text-gray-400 mt-1">
                            {notification.message}
                          </p>
                          
                          {notification.metadata && (
                            <div className="flex flex-wrap gap-2 mt-2">
                              {notification.metadata.freelancerName && (
                                <Badge variant="outline" className="text-xs">
                                  Freelancer: {notification.metadata.freelancerName}
                                </Badge>
                              )}
                              {notification.metadata.proposalCount && (
                                <Badge variant="outline" className="text-xs text-blue-600">
                                  {notification.metadata.proposalCount} proposals
                                </Badge>
                              )}
                              {notification.metadata.amount && (
                                <Badge variant="outline" className="text-xs text-green-600">
                                  ${notification.metadata.amount.toLocaleString()} USDC
                                </Badge>
                              )}
                              {notification.metadata.milestoneTitle && (
                                <Badge variant="outline" className="text-xs text-orange-600">
                                  {notification.metadata.milestoneTitle}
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

      {/* Quick Actions */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Manage your notification preferences and project settings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Button variant="outline" className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Notification Settings
            </Button>
            <Button variant="outline" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Project Settings
            </Button>
            <Button variant="outline" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Message Settings
            </Button>
            <Button variant="outline" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Freelancer Preferences
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}