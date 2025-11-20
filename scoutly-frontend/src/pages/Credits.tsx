import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CreditCard,
  TrendingUp,
  TrendingDown,
  Download,
  Check,
  Zap,
  AlertCircle,
  Calendar,
  Receipt,
  Settings as SettingsIcon,
} from 'lucide-react';
import { CanAccess } from '@/components/shared/CanAccess';
import { Permission } from '@/types/permissions';
import type { CreditPackage, CreditTransaction, UsageCategory } from '@/types';

const Credits: React.FC = () => {
  const navigate = useNavigate();
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);

  // Mock credit balance
  const balance = {
    current_balance: 2450,
    total_purchased: 5000,
    total_used: 2550,
    total_bonus: 0,
    low_balance_threshold: 500,
    auto_recharge_enabled: true,
    auto_recharge_threshold: 500,
    auto_recharge_amount: 1000,
  };

  // Mock packages
  const packages: CreditPackage[] = [
    {
      id: 'pkg-1',
      name: 'Starter',
      description: 'Perfect for small teams getting started',
      credits: 500,
      bonus_credits: 0,
      total_credits: 500,
      price: 50,
      currency: 'USD',
      price_per_credit: 0.10,
      features: ['AI Screening', 'Basic Support', 'Email Support'],
      is_popular: false,
      is_custom: false,
      display_order: 1,
      is_active: true,
      created_at: '2025-01-01T00:00:00Z',
      updated_at: '2025-01-01T00:00:00Z',
    },
    {
      id: 'pkg-2',
      name: 'Professional',
      description: 'Most popular for growing teams',
      credits: 2000,
      bonus_credits: 200,
      total_credits: 2200,
      price: 180,
      currency: 'USD',
      price_per_credit: 0.09,
      discount_percentage: 10,
      features: ['AI Screening', 'AI Calls', 'Priority Support', '24/7 Email Support'],
      is_popular: true,
      is_custom: false,
      display_order: 2,
      is_active: true,
      created_at: '2025-01-01T00:00:00Z',
      updated_at: '2025-01-01T00:00:00Z',
    },
    {
      id: 'pkg-3',
      name: 'Enterprise',
      description: 'For large organizations with high volume',
      credits: 10000,
      bonus_credits: 1500,
      total_credits: 11500,
      price: 800,
      currency: 'USD',
      price_per_credit: 0.08,
      discount_percentage: 20,
      features: ['Everything in Pro', 'Dedicated Support', 'Custom Integration', 'SLA Guarantee'],
      is_popular: false,
      is_custom: false,
      display_order: 3,
      is_active: true,
      created_at: '2025-01-01T00:00:00Z',
      updated_at: '2025-01-01T00:00:00Z',
    },
  ];

  // Mock recent transactions
  const transactions: CreditTransaction[] = [
    {
      id: 'txn-1',
      organization_id: 'org-1',
      type: 'USAGE',
      status: 'COMPLETED',
      amount: -10,
      balance_before: 2460,
      balance_after: 2450,
      description: 'AI Call - Sarah Johnson',
      category: 'AI_CALLS',
      user_name: 'John Smith',
      created_at: '2025-02-12T10:30:00Z',
      completed_at: '2025-02-12T10:30:00Z',
    },
    {
      id: 'txn-2',
      organization_id: 'org-1',
      type: 'USAGE',
      status: 'COMPLETED',
      amount: -5,
      balance_before: 2465,
      balance_after: 2460,
      description: 'SMS - Interview Reminder',
      category: 'SMS',
      user_name: 'Jane Doe',
      created_at: '2025-02-12T09:00:00Z',
      completed_at: '2025-02-12T09:00:00Z',
    },
    {
      id: 'txn-3',
      organization_id: 'org-1',
      type: 'PURCHASE',
      status: 'COMPLETED',
      amount: 2000,
      balance_before: 465,
      balance_after: 2465,
      description: 'Professional Package',
      payment_method: 'CREDIT_CARD',
      payment_status: 'SUCCEEDED',
      amount_paid: 180,
      currency: 'USD',
      created_at: '2025-02-10T14:00:00Z',
      completed_at: '2025-02-10T14:00:05Z',
      receipt_url: '/receipts/receipt-1.pdf',
    },
    {
      id: 'txn-4',
      organization_id: 'org-1',
      type: 'USAGE',
      status: 'COMPLETED',
      amount: -15,
      balance_before: 480,
      balance_after: 465,
      description: 'AI Screening - Multiple Candidates',
      category: 'AI_SCREENING',
      user_name: 'John Smith',
      created_at: '2025-02-09T16:30:00Z',
      completed_at: '2025-02-09T16:30:00Z',
    },
  ];

  // Mock usage stats
  const usageStats = {
    by_category: [
      { category: 'AI_CALLS' as UsageCategory, credits_used: 850, percentage: 33.3 },
      { category: 'AI_SCREENING' as UsageCategory, credits_used: 720, percentage: 28.2 },
      { category: 'SMS' as UsageCategory, credits_used: 520, percentage: 20.4 },
      { category: 'EMAIL' as UsageCategory, credits_used: 310, percentage: 12.2 },
      { category: 'RESUME_PARSING' as UsageCategory, credits_used: 150, percentage: 5.9 },
    ],
    avg_daily_usage: 85,
    projected_monthly_usage: 2550,
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getUsagePercentage = () => {
    return Math.round((balance.total_used / balance.total_purchased) * 100);
  };

  const getCategoryColor = (category: UsageCategory) => {
    const colors = {
      AI_CALLS: 'bg-blue-500',
      AI_SCREENING: 'bg-purple-500',
      SMS: 'bg-green-500',
      EMAIL: 'bg-warning-500',
      RESUME_PARSING: 'bg-pink-500',
      BACKGROUND_CHECK: 'bg-indigo-500',
      JOB_POSTING: 'bg-cyan-500',
      OTHER: 'bg-gray-500',
    };
    return colors[category] || colors.OTHER;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b sticky top-16 z-40">
        <div className="max-w-[1800px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Credits</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Manage your credit balance and purchase history
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-accent transition-colors">
                <Download className="h-4 w-4" />
                Export
              </button>
              <CanAccess permission={Permission.CREDIT_MANAGE}>
                <button
                  onClick={() => navigate('/credits/settings')}
                  className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-accent transition-colors"
                >
                  <SettingsIcon className="h-4 w-4" />
                  Settings
                </button>
              </CanAccess>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1800px] mx-auto px-6 py-6">
        {/* Balance Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-primary-500 to-blue-600 text-white rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm opacity-90">Current Balance</span>
              <CreditCard className="h-5 w-5 opacity-90" />
            </div>
            <p className="text-4xl font-bold mb-1">{balance.current_balance.toLocaleString()}</p>
            <p className="text-sm opacity-90">credits</p>
            {balance.current_balance < balance.low_balance_threshold && (
              <div className="flex items-center gap-1 mt-3 px-2 py-1 bg-white/20 rounded text-xs">
                <AlertCircle className="h-3 w-3" />
                Low balance
              </div>
            )}
          </div>

          <div className="bg-card border rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Total Purchased</span>
              <TrendingUp className="h-5 w-5 text-success-600" />
            </div>
            <p className="text-3xl font-bold mb-1">{balance.total_purchased.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground">credits</p>
          </div>

          <div className="bg-card border rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Total Used</span>
              <TrendingDown className="h-5 w-5 text-danger-600" />
            </div>
            <p className="text-3xl font-bold mb-1">{balance.total_used.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground">{getUsagePercentage()}% usage rate</p>
          </div>

          <div className="bg-card border rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Daily Average</span>
              <Calendar className="h-5 w-5 text-primary-600" />
            </div>
            <p className="text-3xl font-bold mb-1">{usageStats.avg_daily_usage}</p>
            <p className="text-sm text-muted-foreground">credits/day</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Credit Packages */}
          <div className="lg:col-span-2">
            <h2 className="text-xl font-semibold mb-4">Credit Packages</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className={`bg-card border-2 rounded-lg p-6 transition-all hover:shadow-lg cursor-pointer ${
                    pkg.is_popular
                      ? 'border-primary-500 relative'
                      : selectedPackage === pkg.id
                      ? 'border-primary-500'
                      : 'border-border hover:border-primary-300'
                  }`}
                  onClick={() => setSelectedPackage(pkg.id)}
                >
                  {pkg.is_popular && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <span className="px-3 py-1 bg-primary-600 text-white text-xs font-semibold rounded-full">
                        Most Popular
                      </span>
                    </div>
                  )}

                  <div className="text-center">
                    <h3 className="text-lg font-bold mb-2">{pkg.name}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{pkg.description}</p>

                    <div className="mb-4">
                      <p className="text-4xl font-bold text-primary-600">
                        ${pkg.price}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {pkg.total_credits.toLocaleString()} credits
                      </p>
                      {pkg.bonus_credits > 0 && (
                        <p className="text-xs text-success-600 mt-1">
                          +{pkg.bonus_credits} bonus credits
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        ${pkg.price_per_credit}/credit
                      </p>
                    </div>

                    <button
                      className={`w-full py-2 px-4 rounded-lg font-medium transition-colors ${
                        selectedPackage === pkg.id || pkg.is_popular
                          ? 'bg-primary-600 text-white hover:bg-primary-700'
                          : 'bg-accent hover:bg-accent-hover'
                      }`}
                    >
                      {selectedPackage === pkg.id ? 'Selected' : 'Select'}
                    </button>

                    <div className="mt-4 space-y-2 text-left">
                      {pkg.features.map((feature, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-sm">
                          <Check className="h-4 w-4 text-success-600 flex-shrink-0" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Purchase Button */}
            {selectedPackage && (
              <div className="bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg p-4 mb-8">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold">Ready to purchase?</p>
                    <p className="text-sm text-muted-foreground">
                      Selected: {packages.find(p => p.id === selectedPackage)?.name}
                    </p>
                  </div>
                  <CanAccess permission={Permission.CREDIT_PURCHASE}>
                    <button className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium">
                      Purchase Now
                    </button>
                  </CanAccess>
                </div>
              </div>
            )}

            {/* Usage Breakdown */}
            <h2 className="text-xl font-semibold mb-4">Usage Breakdown</h2>
            <div className="bg-card border rounded-lg p-6">
              <div className="space-y-4">
                {usageStats.by_category.map((item) => (
                  <div key={item.category}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">
                        {item.category.replace('_', ' ')}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {item.credits_used} credits ({item.percentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="h-2 bg-accent rounded-full overflow-hidden">
                      <div
                        className={`h-full ${getCategoryColor(item.category)}`}
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Projected Monthly Usage</span>
                  <span className="font-semibold">{usageStats.projected_monthly_usage} credits</span>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Transactions */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Recent Transactions</h2>
            <div className="bg-card border rounded-lg divide-y">
              {transactions.map((txn) => (
                <div key={txn.id} className="p-4 hover:bg-accent transition-colors">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{txn.description}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDate(txn.created_at)}
                      </p>
                      {txn.user_name && (
                        <p className="text-xs text-muted-foreground">by {txn.user_name}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p
                        className={`font-bold ${
                          txn.type === 'PURCHASE' || txn.type === 'BONUS'
                            ? 'text-success-600'
                            : 'text-danger-600'
                        }`}
                      >
                        {txn.amount > 0 ? '+' : ''}{txn.amount}
                      </p>
                      {txn.amount_paid && (
                        <p className="text-xs text-muted-foreground">
                          ${txn.amount_paid}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={`px-2 py-1 rounded-full ${
                        txn.type === 'PURCHASE' || txn.type === 'BONUS'
                          ? 'bg-success-100 text-success-700 dark:bg-success-900/30'
                          : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30'
                      }`}
                    >
                      {txn.type}
                    </span>
                    {txn.receipt_url && (
                      <button className="text-primary-600 hover:text-primary-700 flex items-center gap-1">
                        <Receipt className="h-3 w-3" />
                        Receipt
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {balance.auto_recharge_enabled && (
              <div className="bg-card border rounded-lg p-4 mt-4">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="h-5 w-5 text-warning-500" />
                  <span className="font-semibold">Auto-Recharge Enabled</span>
                </div>
                <p className="text-sm text-muted-foreground mb-2">
                  Automatically purchase {balance.auto_recharge_amount} credits when balance drops below {balance.auto_recharge_threshold}
                </p>
                <button className="text-sm text-primary-600 hover:text-primary-700">
                  Manage Settings →
                </button>
              </div>
            )}

            {/* Quick Stats */}
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border rounded-lg p-4 mt-4">
              <h3 className="font-semibold mb-3">Credit Insights</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Days until depleted</span>
                  <span className="font-semibold">
                    ~{Math.round(balance.current_balance / usageStats.avg_daily_usage)} days
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Most used</span>
                  <span className="font-semibold">AI Calls</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">This month</span>
                  <span className="font-semibold">{usageStats.projected_monthly_usage} credits</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Credits;

