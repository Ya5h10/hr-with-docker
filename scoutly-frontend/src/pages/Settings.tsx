import React, { useEffect, useState } from 'react';
import { Shield, Bell, Palette, CreditCard } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { CanAccess } from '@/components/shared/CanAccess';
import { Permission } from '@/types/permissions';
import { useAuth } from '@/hooks/useAuth';

type Tab = 'security' | 'notifications' | 'appearance' | 'billing';
const TAB_IDS: Tab[] = ['security', 'notifications', 'appearance', 'billing'];
const isTabId = (value: string | null): value is Tab =>
  !!value && TAB_IDS.includes(value as Tab);

const Settings: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<Tab>(() => {
    const initial = searchParams.get('tab');
    return isTabId(initial) ? initial : 'security';
  });
  const { user: _user } = useAuth();

  const tabs = [
    { id: 'security' as Tab, label: 'Security', icon: Shield, permission: Permission.SETTINGS_VIEW },
    { id: 'notifications' as Tab, label: 'Notifications', icon: Bell, permission: Permission.SETTINGS_VIEW },
    { id: 'appearance' as Tab, label: 'Appearance', icon: Palette, permission: Permission.SETTINGS_VIEW },
    { id: 'billing' as Tab, label: 'Billing', icon: CreditCard, permission: Permission.SETTINGS_BILLING },
  ];

  useEffect(() => {
    const current = searchParams.get('tab');
    if (isTabId(current) && current !== activeTab) {
      setActiveTab(current);
      return;
    }
    if (!current && activeTab !== 'security') {
      setActiveTab('security');
    }
  }, [searchParams, activeTab]);

  const handleSelectTab = (tabId: Tab) => {
    setActiveTab(tabId);
    const nextParams = new URLSearchParams(searchParams);
    if (tabId === 'security') {
      nextParams.delete('tab');
    } else {
      nextParams.set('tab', tabId);
    }
    setSearchParams(nextParams, { replace: true });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Settings</h1>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Tabs */}
        <div className="lg:col-span-1">
          <nav className="space-y-1">
            {tabs.map((tab) => (
              <CanAccess key={tab.id} permission={tab.permission}>
                <button
                  onClick={() => handleSelectTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                  }`}
                >
                  <tab.icon className="h-5 w-5" />
                  {tab.label}
                </button>
              </CanAccess>
            ))}
          </nav>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3">
          <div className="bg-card border rounded-lg p-6">
            {activeTab === 'security' && <SecurityTab />}
            {activeTab === 'notifications' && <NotificationsTab />}
            {activeTab === 'appearance' && <AppearanceTab />}
            {activeTab === 'billing' && <BillingTab />}
          </div>
        </div>
      </div>
    </div>
  );
};

// Security Tab
const SecurityTab: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-4">Security Settings</h2>
        <p className="text-sm text-muted-foreground">
          Manage your password and security preferences
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <h3 className="text-sm font-medium mb-2">Change Password</h3>
          <button className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm">
            Update Password
          </button>
        </div>

        <div className="pt-4 border-t">
          <h3 className="text-sm font-medium mb-2">Two-Factor Authentication</h3>
          <p className="text-sm text-muted-foreground mb-3">
            Add an extra layer of security to your account
          </p>
          <button className="px-4 py-2 border border-input hover:bg-accent rounded-lg text-sm">
            Enable 2FA
          </button>
        </div>

        <div className="pt-4 border-t">
          <h3 className="text-sm font-medium mb-2">Active Sessions</h3>
          <div className="space-y-2">
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm font-medium">Current session</p>
              <p className="text-xs text-muted-foreground">Chrome on macOS • Last active now</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Notifications Tab
const NotificationsTab: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-4">Notification Preferences</h2>
        <p className="text-sm text-muted-foreground">
          Choose how you want to be notified
        </p>
      </div>

      <div className="space-y-4">
        {[
          { label: 'Email notifications', description: 'Receive email updates about your activity' },
          { label: 'Push notifications', description: 'Receive push notifications in your browser' },
          { label: 'New candidate alerts', description: 'Get notified when a new candidate is added' },
          { label: 'Interview reminders', description: 'Receive reminders before interviews' },
          { label: 'Campaign updates', description: 'Updates about campaign progress' },
        ].map((item, index) => (
          <div key={index} className="flex items-center justify-between py-3 border-b last:border-0">
            <div>
              <p className="text-sm font-medium">{item.label}</p>
              <p className="text-xs text-muted-foreground">{item.description}</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" defaultChecked className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-600"></div>
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};

// Appearance Tab
const AppearanceTab: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-4">Appearance</h2>
        <p className="text-sm text-muted-foreground">
          Customize how Scoutly looks for you
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <h3 className="text-sm font-medium mb-3">Theme</h3>
          <div className="grid grid-cols-3 gap-3">
            {['Light', 'Dark', 'System'].map((theme) => (
              <button
                key={theme}
                className="p-4 border rounded-lg hover:border-primary-500 transition-colors"
              >
                <p className="text-sm font-medium">{theme}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t">
          <h3 className="text-sm font-medium mb-3">Display Density</h3>
          <div className="space-y-2">
            {['Comfortable', 'Compact'].map((density) => (
              <label key={density} className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="density" className="text-primary-600" />
                <span className="text-sm">{density}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Billing Tab
const BillingTab: React.FC = () => {
  return (
    <CanAccess 
      permission={Permission.SETTINGS_BILLING}
      fallback={
        <div className="text-center py-12">
          <p className="text-muted-foreground">You don't have permission to view billing settings.</p>
        </div>
      }
    >
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold mb-4">Billing & Subscription</h2>
          <p className="text-sm text-muted-foreground">
            Manage your subscription and payment methods
          </p>
        </div>

        <div className="p-4 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg">
          <h3 className="text-sm font-medium mb-1">Current Plan</h3>
          <p className="text-2xl font-bold text-primary-600">Professional</p>
          <p className="text-sm text-muted-foreground mt-1">$99/month • Renews on Dec 15, 2025</p>
          <button className="mt-3 text-sm text-primary-600 hover:underline">
            Upgrade Plan
          </button>
        </div>

        <div>
          <h3 className="text-sm font-medium mb-3">Payment Method</h3>
          <div className="p-4 border rounded-lg">
            <p className="text-sm font-medium">Visa ending in 4242</p>
            <p className="text-xs text-muted-foreground">Expires 12/2025</p>
          </div>
        </div>
      </div>
    </CanAccess>
  );
};

export default Settings;

