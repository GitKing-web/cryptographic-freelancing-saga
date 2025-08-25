'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useWallet } from '@solana/wallet-adapter-react';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';
import { toast } from 'sonner';
import { 
  User, 
  Wallet, 
  Bell, 
  Monitor, 
  Moon, 
  Sun, 
  LogOut,
  Save,
  Camera,
  X,
  Shield,
  Settings
} from 'lucide-react';

const avatarOptions = [
  'https://api.dicebear.com/7.x/avataaars/svg?seed=admin1',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=admin2',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=admin3',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=admin4',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=admin5',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=admin6',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=admin7',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=admin8',
];

export default function AdminSettings() {
  const { publicKey, disconnect } = useWallet();
  const { setVisible } = useWalletModal();
  
  // Profile state
  const [profile, setProfile] = useState({
    name: '',
    username: '',
    email: '',
    avatar: '',
    role: 'admin',
    department: 'operations' as 'operations' | 'finance' | 'support' | 'development' | 'marketing'
  });

  // Settings state
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    pushNotifications: true,
    systemAlerts: true,
    securityAlerts: true,
    userReports: true,
    transactionAlerts: true,
    maintenanceAlerts: true,
    emergencyAlerts: true
  });

  const [appearance, setAppearance] = useState({
    theme: 'system' as 'light' | 'dark' | 'system',
    language: 'en',
    timezone: 'UTC'
  });

  const [platform, setPlatform] = useState({
    maintenanceMode: false,
    userRegistration: true,
    freelancerVerification: true,
    hirerVerification: false,
    automaticPayouts: true,
    disputeResolution: true,
    contentModeration: true,
    apiRateLimit: '1000' as '500' | '1000' | '2000' | '5000'
  });

  const [security, setSecurity] = useState({
    twoFactorAuth: true,
    sessionTimeout: '60' as '30' | '60' | '120' | '240',
    ipWhitelist: '',
    auditLogging: true,
    securityNotifications: true
  });

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [showAvatarSelector, setShowAvatarSelector] = useState(false);

  useEffect(() => {
    loadAdminProfile();
  }, []);

  const loadAdminProfile = async () => {
    try {
      const response = await fetch('/api/admin/profile');
      if (response.ok) {
        const data = await response.json();
        setProfile(data);
      }
    } catch (error) {
      console.error('Failed to load admin profile:', error);
    }
  };

  const handleSaveProfile = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/admin/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      });

      if (response.ok) {
        toast.success('Admin profile updated successfully');
      } else {
        throw new Error('Failed to update profile');
      }
    } catch (error) {
      toast.error('Failed to update admin profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveNotifications = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/admin/notifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(notifications)
      });

      if (response.ok) {
        toast.success('Notification preferences updated');
      } else {
        throw new Error('Failed to update notifications');
      }
    } catch (error) {
      toast.error('Failed to update notification preferences');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSavePlatformSettings = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/admin/platform-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(platform)
      });

      if (response.ok) {
        toast.success('Platform settings updated successfully');
        if (platform.maintenanceMode) {
          toast('Platform is now in maintenance mode', { icon: '⚠️' });
        }
      } else {
        throw new Error('Failed to update platform settings');
      }
    } catch (error) {
      toast.error('Failed to update platform settings');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveSecuritySettings = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/admin/security-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(security)
      });

      if (response.ok) {
        toast.success('Security settings updated successfully');
      } else {
        throw new Error('Failed to update security settings');
      }
    } catch (error) {
      toast.error('Failed to update security settings');
    } finally {
      setIsLoading(false);
    }
  };

  const handleWalletChange = () => {
    setVisible(true);
  };

  const handleSignOut = async () => {
    try {
      await disconnect();
      await fetch('/api/auth/signout', { method: 'POST' });
      window.location.href = '/';
    } catch (error) {
      toast.error('Failed to sign out');
    }
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Settings</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Manage administrative settings and platform configuration
        </p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="wallet" className="flex items-center gap-2">
            <Wallet className="h-4 w-4" />
            Wallet
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="platform" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Platform
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Security
          </TabsTrigger>
          <TabsTrigger value="appearance" className="flex items-center gap-2">
            <Monitor className="h-4 w-4" />
            Appearance
          </TabsTrigger>
        </TabsList>

        {/* Profile Settings */}
        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Admin Profile</CardTitle>
              <CardDescription>
                Your administrative profile and contact information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Avatar Section */}
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={profile.avatar} />
                  <AvatarFallback>{profile.name?.charAt(0) || 'A'}</AvatarFallback>
                </Avatar>
                <div>
                  <Button 
                    variant="outline" 
                    onClick={() => setShowAvatarSelector(true)}
                    className="flex items-center gap-2"
                  >
                    <Camera className="h-4 w-4" />
                    Change Avatar
                  </Button>
                  <p className="text-sm text-gray-500 mt-1">
                    Choose from admin avatar collection
                  </p>
                </div>
              </div>

              {/* Avatar Selector Modal */}
              {showAvatarSelector && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold">Choose Avatar</h3>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowAvatarSelector(false)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-4 gap-4">
                      {avatarOptions.map((avatar, index) => (
                        <button
                          key={index}
                          onClick={() => {
                            setProfile({ ...profile, avatar });
                            setShowAvatarSelector(false);
                          }}
                          className="rounded-full hover:ring-2 ring-blue-500 transition-all"
                        >
                          <Avatar className="h-16 w-16">
                            <AvatarImage src={avatar} />
                          </Avatar>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    placeholder="Your full name"
                  />
                </div>
                <div>
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    value={profile.username}
                    onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                    placeholder="Admin username"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    placeholder="admin@taskfi.com"
                  />
                </div>
                <div>
                  <Label htmlFor="department">Department</Label>
                  <Select
                    value={profile.department}
                    onValueChange={(value: 'operations' | 'finance' | 'support' | 'development' | 'marketing') => 
                      setProfile({ ...profile, department: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="operations">Operations</SelectItem>
                      <SelectItem value="finance">Finance</SelectItem>
                      <SelectItem value="support">Support</SelectItem>
                      <SelectItem value="development">Development</SelectItem>
                      <SelectItem value="marketing">Marketing</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={handleSaveProfile} disabled={isLoading}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Profile
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Wallet Settings */}
        <TabsContent value="wallet">
          <Card>
            <CardHeader>
              <CardTitle>Admin Wallet Settings</CardTitle>
              <CardDescription>
                Manage administrative wallet connection and treasury access
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h3 className="font-medium">Connected Admin Wallet</h3>
                  <p className="text-sm text-gray-500">
                    {publicKey ? `${publicKey.toBase58().slice(0, 8)}...${publicKey.toBase58().slice(-8)}` : 'No wallet connected'}
                  </p>
                </div>
                <Button variant="outline" onClick={handleWalletChange}>
                  Change Wallet
                </Button>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="font-medium">Administrative Controls</h3>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Treasury access</p>
                    <p className="text-sm text-gray-500">Access to platform treasury functions</p>
                  </div>
                  <Switch defaultChecked disabled />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Emergency withdrawal</p>
                    <p className="text-sm text-gray-500">Emergency access to platform funds</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Multi-signature required</p>
                    <p className="text-sm text-gray-500">Require multiple admin signatures for large transactions</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>

              <Separator />

              <div className="flex justify-end">
                <Button variant="destructive" onClick={handleSignOut}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Admin Sign Out
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notification Settings */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Admin Notification Preferences</CardTitle>
              <CardDescription>
                Configure administrative alerts and system notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-medium">System Alerts</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">System alerts</p>
                      <p className="text-sm text-gray-500">Critical system status updates</p>
                    </div>
                    <Switch
                      checked={notifications.systemAlerts}
                      onCheckedChange={(checked) => 
                        setNotifications({ ...notifications, systemAlerts: checked })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Security alerts</p>
                      <p className="text-sm text-gray-500">Security incidents and breach attempts</p>
                    </div>
                    <Switch
                      checked={notifications.securityAlerts}
                      onCheckedChange={(checked) => 
                        setNotifications({ ...notifications, securityAlerts: checked })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Emergency alerts</p>
                      <p className="text-sm text-gray-500">Platform emergencies requiring immediate attention</p>
                    </div>
                    <Switch
                      checked={notifications.emergencyAlerts}
                      onCheckedChange={(checked) => 
                        setNotifications({ ...notifications, emergencyAlerts: checked })
                      }
                    />
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="font-medium">User & Transaction Monitoring</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">User reports</p>
                      <p className="text-sm text-gray-500">New user reports and disputes</p>
                    </div>
                    <Switch
                      checked={notifications.userReports}
                      onCheckedChange={(checked) => 
                        setNotifications({ ...notifications, userReports: checked })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Transaction alerts</p>
                      <p className="text-sm text-gray-500">Large transactions and payment issues</p>
                    </div>
                    <Switch
                      checked={notifications.transactionAlerts}
                      onCheckedChange={(checked) => 
                        setNotifications({ ...notifications, transactionAlerts: checked })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Maintenance alerts</p>
                      <p className="text-sm text-gray-500">Scheduled maintenance and system updates</p>
                    </div>
                    <Switch
                      checked={notifications.maintenanceAlerts}
                      onCheckedChange={(checked) => 
                        setNotifications({ ...notifications, maintenanceAlerts: checked })
                      }
                    />
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="font-medium">General Notifications</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Email notifications</p>
                      <p className="text-sm text-gray-500">Receive notifications via email</p>
                    </div>
                    <Switch
                      checked={notifications.emailNotifications}
                      onCheckedChange={(checked) => 
                        setNotifications({ ...notifications, emailNotifications: checked })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Push notifications</p>
                      <p className="text-sm text-gray-500">Receive browser push notifications</p>
                    </div>
                    <Switch
                      checked={notifications.pushNotifications}
                      onCheckedChange={(checked) => 
                        setNotifications({ ...notifications, pushNotifications: checked })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={handleSaveNotifications} disabled={isLoading}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Preferences
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Platform Settings */}
        <TabsContent value="platform">
          <Card>
            <CardHeader>
              <CardTitle>Platform Settings</CardTitle>
              <CardDescription>
                Configure platform-wide settings and features
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-medium">System Controls</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Maintenance mode</p>
                      <p className="text-sm text-gray-500">Put platform in maintenance mode</p>
                    </div>
                    <Switch
                      checked={platform.maintenanceMode}
                      onCheckedChange={(checked) => 
                        setPlatform({ ...platform, maintenanceMode: checked })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">User registration</p>
                      <p className="text-sm text-gray-500">Allow new user registrations</p>
                    </div>
                    <Switch
                      checked={platform.userRegistration}
                      onCheckedChange={(checked) => 
                        setPlatform({ ...platform, userRegistration: checked })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">API rate limit</p>
                      <p className="text-sm text-gray-500">Requests per hour per user</p>
                    </div>
                    <Select
                      value={platform.apiRateLimit}
                      onValueChange={(value: '500' | '1000' | '2000' | '5000') => 
                        setPlatform({ ...platform, apiRateLimit: value })
                      }
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="500">500/hour</SelectItem>
                        <SelectItem value="1000">1,000/hour</SelectItem>
                        <SelectItem value="2000">2,000/hour</SelectItem>
                        <SelectItem value="5000">5,000/hour</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="font-medium">User Verification</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Freelancer verification</p>
                      <p className="text-sm text-gray-500">Require identity verification for freelancers</p>
                    </div>
                    <Switch
                      checked={platform.freelancerVerification}
                      onCheckedChange={(checked) => 
                        setPlatform({ ...platform, freelancerVerification: checked })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Hirer verification</p>
                      <p className="text-sm text-gray-500">Require identity verification for hirers</p>
                    </div>
                    <Switch
                      checked={platform.hirerVerification}
                      onCheckedChange={(checked) => 
                        setPlatform({ ...platform, hirerVerification: checked })
                      }
                    />
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="font-medium">Automated Systems</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Automatic payouts</p>
                      <p className="text-sm text-gray-500">Automatically release payments after completion</p>
                    </div>
                    <Switch
                      checked={platform.automaticPayouts}
                      onCheckedChange={(checked) => 
                        setPlatform({ ...platform, automaticPayouts: checked })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Dispute resolution</p>
                      <p className="text-sm text-gray-500">Enable automated dispute resolution system</p>
                    </div>
                    <Switch
                      checked={platform.disputeResolution}
                      onCheckedChange={(checked) => 
                        setPlatform({ ...platform, disputeResolution: checked })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Content moderation</p>
                      <p className="text-sm text-gray-500">Automatically moderate user-generated content</p>
                    </div>
                    <Switch
                      checked={platform.contentModeration}
                      onCheckedChange={(checked) => 
                        setPlatform({ ...platform, contentModeration: checked })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={handleSavePlatformSettings} disabled={isLoading}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Platform Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>
                Configure security policies and access controls
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-medium">Authentication</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Two-factor authentication</p>
                      <p className="text-sm text-gray-500">Require 2FA for admin accounts</p>
                    </div>
                    <Switch
                      checked={security.twoFactorAuth}
                      onCheckedChange={(checked) => 
                        setSecurity({ ...security, twoFactorAuth: checked })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Session timeout</p>
                      <p className="text-sm text-gray-500">Automatic logout after inactivity (minutes)</p>
                    </div>
                    <Select
                      value={security.sessionTimeout}
                      onValueChange={(value: '30' | '60' | '120' | '240') => 
                        setSecurity({ ...security, sessionTimeout: value })
                      }
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="30">30 min</SelectItem>
                        <SelectItem value="60">60 min</SelectItem>
                        <SelectItem value="120">2 hours</SelectItem>
                        <SelectItem value="240">4 hours</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="font-medium">Access Control</h3>
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="ipWhitelist">IP Whitelist</Label>
                    <Textarea
                      id="ipWhitelist"
                      value={security.ipWhitelist}
                      onChange={(e) => setSecurity({ ...security, ipWhitelist: e.target.value })}
                      placeholder="Enter IP addresses (one per line)&#10;192.168.1.1&#10;10.0.0.0/8"
                      rows={3}
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Only allow admin access from these IP addresses
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="font-medium">Monitoring</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Audit logging</p>
                      <p className="text-sm text-gray-500">Log all administrative actions</p>
                    </div>
                    <Switch
                      checked={security.auditLogging}
                      onCheckedChange={(checked) => 
                        setSecurity({ ...security, auditLogging: checked })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Security notifications</p>
                      <p className="text-sm text-gray-500">Real-time security event notifications</p>
                    </div>
                    <Switch
                      checked={security.securityNotifications}
                      onCheckedChange={(checked) => 
                        setSecurity({ ...security, securityNotifications: checked })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={handleSaveSecuritySettings} disabled={isLoading}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Security Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Appearance Settings */}
        <TabsContent value="appearance">
          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>
                Customize how the admin interface looks and feels
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Theme</Label>
                <div className="grid grid-cols-3 gap-3 mt-2">
                  <button
                    onClick={() => setAppearance({ ...appearance, theme: 'light' })}
                    className={`p-3 border rounded-lg flex flex-col items-center gap-2 ${
                      appearance.theme === 'light' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                    }`}
                  >
                    <Sun className="h-5 w-5" />
                    <span className="text-sm">Light</span>
                  </button>
                  <button
                    onClick={() => setAppearance({ ...appearance, theme: 'dark' })}
                    className={`p-3 border rounded-lg flex flex-col items-center gap-2 ${
                      appearance.theme === 'dark' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                    }`}
                  >
                    <Moon className="h-5 w-5" />
                    <span className="text-sm">Dark</span>
                  </button>
                  <button
                    onClick={() => setAppearance({ ...appearance, theme: 'system' })}
                    className={`p-3 border rounded-lg flex flex-col items-center gap-2 ${
                      appearance.theme === 'system' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                    }`}
                  >
                    <Monitor className="h-5 w-5" />
                    <span className="text-sm">System</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="language">Language</Label>
                  <Select
                    value={appearance.language}
                    onValueChange={(value) => setAppearance({ ...appearance, language: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="es">Español</SelectItem>
                      <SelectItem value="fr">Français</SelectItem>
                      <SelectItem value="de">Deutsch</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select
                    value={appearance.timezone}
                    onValueChange={(value) => setAppearance({ ...appearance, timezone: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="UTC">UTC</SelectItem>
                      <SelectItem value="America/New_York">Eastern Time</SelectItem>
                      <SelectItem value="America/Chicago">Central Time</SelectItem>
                      <SelectItem value="America/Denver">Mountain Time</SelectItem>
                      <SelectItem value="America/Los_Angeles">Pacific Time</SelectItem>
                      <SelectItem value="Europe/London">London</SelectItem>
                      <SelectItem value="Europe/Paris">Paris</SelectItem>
                      <SelectItem value="Asia/Tokyo">Tokyo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end">
                <Button>
                  <Save className="h-4 w-4 mr-2" />
                  Save Preferences
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}