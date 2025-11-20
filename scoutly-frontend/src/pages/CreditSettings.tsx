import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CreditCard, Zap, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

const CreditSettings: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [autoRefillEnabled, setAutoRefillEnabled] = useState(false);
  const [threshold, setThreshold] = useState(200);
  const [refillAmount, setRefillAmount] = useState(2000);

  const handleSaveSettings = () => {
    toast({
      title: 'Settings Saved',
      description: 'Your credit settings have been updated successfully.',
    });
  };

  const packages = [
    { name: 'Starter', credits: 2000, price: 20000, bonus: 0, popular: false },
    { name: 'Professional', credits: 5000, price: 50000, bonus: 500, popular: true },
    { name: 'Enterprise', credits: 15000, price: 100000, bonus: 3000, popular: false },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <Button variant="ghost" onClick={() => navigate('/credits')} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Credits
        </Button>

        <h1 className="text-3xl font-bold mb-6">Credit Settings</h1>

        <div className="space-y-6">
          {/* Auto-Refill Settings */}
          <Card className="p-6">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Zap className="w-5 h-5 text-indigo-600" />
                  Auto-Refill
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Automatically purchase credits when balance runs low
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="autoRefill">Enable</Label>
                <input
                  type="checkbox"
                  id="autoRefill"
                  checked={autoRefillEnabled}
                  onChange={(e) => setAutoRefillEnabled(e.target.checked)}
                  className="w-12 h-6"
                />
              </div>
            </div>

            {autoRefillEnabled && (
              <div className="space-y-4 pt-4 border-t">
                <div>
                  <Label htmlFor="threshold">
                    Refill when balance drops below: {threshold} credits
                  </Label>
                  <input
                    type="range"
                    id="threshold"
                    min="100"
                    max="1000"
                    step="50"
                    value={threshold}
                    onChange={(e) => setThreshold(parseInt(e.target.value))}
                    className="w-full mt-2"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>100</span>
                    <span>1000</span>
                  </div>
                </div>

                <div>
                  <Label htmlFor="refillAmount">Refill Amount</Label>
                  <select
                    id="refillAmount"
                    value={refillAmount}
                    onChange={(e) => setRefillAmount(parseInt(e.target.value))}
                    className="w-full px-3 py-2 border rounded-lg mt-2"
                  >
                    {packages.map((pkg) => (
                      <option key={pkg.name} value={pkg.credits}>
                        {pkg.name} - {pkg.credits + pkg.bonus} credits (₹{pkg.price / 100})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                  <div className="text-sm text-indigo-900">
                    <strong>Preview:</strong> When your balance drops below {threshold} credits,
                    we'll automatically purchase {refillAmount} credits for ₹
                    {(packages.find((p) => p.credits === refillAmount)?.price || 0) / 100}
                  </div>
                </div>
              </div>
            )}
          </Card>

          {/* Notifications */}
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Bell className="w-5 h-5 text-indigo-600" />
              Notifications
            </h2>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">Low Balance Alert</div>
                  <div className="text-sm text-gray-600">
                    Get notified when credits are running low
                  </div>
                </div>
                <input type="checkbox" defaultChecked className="w-5 h-5" />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">Auto-Refill Confirmation</div>
                  <div className="text-sm text-gray-600">
                    Email notification after auto-refill occurs
                  </div>
                </div>
                <input type="checkbox" defaultChecked className="w-5 h-5" />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">Weekly Usage Summary</div>
                  <div className="text-sm text-gray-600">
                    Receive weekly credit usage reports
                  </div>
                </div>
                <input type="checkbox" className="w-5 h-5" />
              </div>
            </div>
          </Card>

          {/* Payment Method */}
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-indigo-600" />
              Payment Method
            </h2>

            <div className="space-y-4">
              <div className="p-4 border rounded-lg flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CreditCard className="w-8 h-8 text-gray-400" />
                  <div>
                    <div className="font-medium">•••• •••• •••• 4242</div>
                    <div className="text-sm text-gray-600">Expires 12/25</div>
                  </div>
                  <Badge>Primary</Badge>
                </div>
                <Button variant="outline" size="sm">
                  Remove
                </Button>
              </div>

              <Button variant="outline">
                + Add Payment Method
              </Button>
            </div>
          </Card>

          {/* Billing History */}
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Recent Purchases</h2>
            
            <div className="space-y-3">
              {[
                { date: '2025-11-10', amount: 50000, credits: 5500, status: 'Completed' },
                { date: '2025-10-15', amount: 20000, credits: 2000, status: 'Completed' },
              ].map((purchase, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">{purchase.credits} credits</div>
                    <div className="text-sm text-gray-600">
                      {new Date(purchase.date).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">₹{purchase.amount / 100}</div>
                    <Badge variant="default">{purchase.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Save Button */}
          <div className="flex gap-3">
            <Button onClick={handleSaveSettings}>
              Save Settings
            </Button>
            <Button variant="outline" onClick={() => navigate('/credits')}>
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreditSettings;

