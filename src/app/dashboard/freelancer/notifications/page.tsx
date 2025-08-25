'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from "sonner";
import { 
  Bell, 
  BellOff, 
  Check, 
  CheckCheck, 
  Trash2, 
  Filter,
  Briefcase,
  MessageSquare,
  DollarSign,
  AlertTriangle,
  Info,
  Star,
  Clock
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Notification {
  id: string;
  type: 'job_match' | 'message' | 'payment' | 'system' | 'review' | 'application';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  priority: 'low' | 'medium' | 'high';
  actionUrl?: string;
  metadata?: {
    jobId?: string;
    clientName?: string;
    amount?: number;
    rating?: number;
  };
}

const notificationIcons = {
  job_match: Briefcase,
  message: MessageSquare,
  payment: DollarSign,
  system: AlertTriangle,
  review: Star,
  application: Info
};

const priorityColors = {
  low: 'bg-gray-100 border-gray-300',
  medium: 'bg-blue-50 border-blue-300',
  high: 'bg-red-50 border-red-300'
};

export default function FreelancerNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread' | 'job_match' | 'message' | 'payment' | 'system' | 'review' | 'application'>('all');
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
          type: 'job_match',
          title: 'New Job Match: Web3 Frontend Developer',
          message: 'A new job posting matches your skills: React, TypeScript, Solana. Budget: $3,000-$5,000',
          isRead: false,
          createdAt: '2024-01-15T10:30:00Z',
          priority: 'high',
          actionUrl: '/dashboard/marketplace/job/123',
          metadata: {
            jobId: '123',
            clientName: 'TechCorp Inc.'
          }
        },
        {
          id: '2',
          type: 'message',
          title: 'New Message from Client',
          message: 'Sarah Johnson has sent you a message about the mobile app project.',
          isRead: false,
          createdAt: '2024-01-15T09:15:00Z',
          priority: 'medium',
          actionUrl: '/dashboard/messages/456',
          metadata: {
            clientName: 'Sarah Johnson'
          }
        },
        {
          id: '3',
          type: 'payment',
          title: 'Payment Received',
          message: 'You have received a payment of $2,500 USDC for the E-commerce Website project.',
          isRead: true,
          createdAt: '2024-01-14T16:45:00Z',
          priority: 'high',
          actionUrl: '/dashboard/freelancer/payments',
          metadata: {
            amount: 2500
          }
        },
        {
          id: '4',
          type: 'review',
          title: 'New Review Received',
          message: 'John Doe has left you a 5-star review for the Logo Design project.',
          isRead: true,
          createdAt: '2024-01-14T14:20:00Z',
          priority: 'medium',
          metadata: {
            clientName: 'John Doe',
            rating: 5
          }
        },
        {
          id: '5',
          type: 'application',
          title: 'Application Update',
          message: 'Your proposal for "Mobile App Development" has been shortlisted.',
          isRead: false,
          createdAt: '2024-01-14T11:30:00Z',
          priority: 'medium',
          actionUrl: '/dashboard/freelancer/proposals'
        },
        {
          id: '6',
          type: 'system',
          title: 'Profile Verification Complete',
          message: 'Congratulations! Your freelancer profile has been verified. You can now bid on premium projects.',
          isRead: true,
          createdAt: '2024-01-13T09:00:00Z',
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
            Stay updated with your freelance activities and opportunities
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
              <SelectItem value="job_match">Job Matches</SelectItem>
              <SelectItem value="message">Messages</SelectItem>
              <SelectItem value="payment">Payments</SelectItem>
              <SelectItem value="application">Applications</SelectItem>
              <SelectItem value="review">Reviews</SelectItem>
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
                      notification.type === 'job_match' ? 'bg-blue-100 text-blue-600' :
                      notification.type === 'message' ? 'bg-purple-100 text-purple-600' :
                      notification.type === 'review' ? 'bg-yellow-100 text-yellow-600' :
                      notification.type === 'application' ? 'bg-indigo-100 text-indigo-600' :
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
                              {notification.metadata.clientName && (
                                <Badge variant="outline" className="text-xs">
                                  Client: {notification.metadata.clientName}
                                </Badge>
                              )}
                              {notification.metadata.amount && (
                                <Badge variant="outline" className="text-xs text-green-600">
                                  ${notification.metadata.amount.toLocaleString()} USDC
                                </Badge>
                              )}
                              {notification.metadata.rating && (
                                <Badge variant="outline" className="text-xs text-yellow-600">
                                  {notification.metadata.rating}★ Rating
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
            Manage your notification preferences and settings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Notification Settings
            </Button>
            <Button variant="outline" className="flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              Job Preferences
            </Button>
            <Button variant="outline" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Message Settings
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}