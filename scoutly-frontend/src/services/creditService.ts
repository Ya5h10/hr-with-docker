import api from './api';
import type {
  CreditBalance,
  CreditTransaction,
  CreditPackage,
  Subscription,
  Payment,
  Invoice,
  UsageStats,
  AutoRechargeSettings,
  CreditAlert,
  PurchaseCreditData,
  CreateSubscriptionData,
  CreditFilters,
  BillingInfo,
  PaymentMethodData,
} from '@/types';

class CreditService {
  /**
   * Get current credit balance
   */
  async getBalance(): Promise<CreditBalance> {
    const response = await api.get<CreditBalance>('/credits/balance');
    return response.data;
  }

  /**
   * Get credit transactions
   */
  async getTransactions(
    filters?: CreditFilters,
    page: number = 1,
    limit: number = 50
  ): Promise<{ transactions: CreditTransaction[]; total: number }> {
    const response = await api.get('/credits/transactions', {
      params: { ...filters, page, limit },
    });
    return response.data;
  }

  /**
   * Get a single transaction
   */
  async getTransactionById(transactionId: string): Promise<CreditTransaction> {
    const response = await api.get<CreditTransaction>(`/credits/transactions/${transactionId}`);
    return response.data;
  }

  /**
   * Get available credit packages
   */
  async getPackages(): Promise<CreditPackage[]> {
    const response = await api.get<CreditPackage[]>('/credits/packages');
    return response.data;
  }

  /**
   * Get a single package
   */
  async getPackageById(packageId: string): Promise<CreditPackage> {
    const response = await api.get<CreditPackage>(`/credits/packages/${packageId}`);
    return response.data;
  }

  /**
   * Purchase credits
   */
  async purchaseCredits(data: PurchaseCreditData): Promise<{
    transaction: CreditTransaction;
    payment: Payment;
  }> {
    const response = await api.post('/credits/purchase', data);
    return response.data;
  }

  /**
   * Get usage statistics
   */
  async getUsageStats(dateFrom?: string, dateTo?: string): Promise<UsageStats> {
    const response = await api.get<UsageStats>('/credits/usage', {
      params: { date_from: dateFrom, date_to: dateTo },
    });
    return response.data;
  }

  /**
   * Get subscription
   */
  async getSubscription(): Promise<Subscription | null> {
    const response = await api.get<Subscription>('/credits/subscription');
    return response.data;
  }

  /**
   * Create subscription
   */
  async createSubscription(data: CreateSubscriptionData): Promise<Subscription> {
    const response = await api.post<Subscription>('/credits/subscription', data);
    return response.data;
  }

  /**
   * Update subscription
   */
  async updateSubscription(data: Partial<CreateSubscriptionData>): Promise<Subscription> {
    const response = await api.patch<Subscription>('/credits/subscription', data);
    return response.data;
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(reason?: string): Promise<Subscription> {
    const response = await api.post<Subscription>('/credits/subscription/cancel', { reason });
    return response.data;
  }

  /**
   * Reactivate subscription
   */
  async reactivateSubscription(): Promise<Subscription> {
    const response = await api.post<Subscription>('/credits/subscription/reactivate');
    return response.data;
  }

  /**
   * Get payments
   */
  async getPayments(page: number = 1, limit: number = 20): Promise<{
    payments: Payment[];
    total: number;
  }> {
    const response = await api.get('/credits/payments', {
      params: { page, limit },
    });
    return response.data;
  }

  /**
   * Get a single payment
   */
  async getPaymentById(paymentId: string): Promise<Payment> {
    const response = await api.get<Payment>(`/credits/payments/${paymentId}`);
    return response.data;
  }

  /**
   * Get invoices
   */
  async getInvoices(page: number = 1, limit: number = 20): Promise<{
    invoices: Invoice[];
    total: number;
  }> {
    const response = await api.get('/credits/invoices', {
      params: { page, limit },
    });
    return response.data;
  }

  /**
   * Get a single invoice
   */
  async getInvoiceById(invoiceId: string): Promise<Invoice> {
    const response = await api.get<Invoice>(`/credits/invoices/${invoiceId}`);
    return response.data;
  }

  /**
   * Download invoice PDF
   */
  async downloadInvoice(invoiceId: string): Promise<Blob> {
    const response = await api.get(`/credits/invoices/${invoiceId}/download`, {
      responseType: 'blob',
    });
    return response.data;
  }

  /**
   * Get auto-recharge settings
   */
  async getAutoRechargeSettings(): Promise<AutoRechargeSettings> {
    const response = await api.get<AutoRechargeSettings>('/credits/auto-recharge');
    return response.data;
  }

  /**
   * Update auto-recharge settings
   */
  async updateAutoRechargeSettings(settings: Partial<AutoRechargeSettings>): Promise<AutoRechargeSettings> {
    const response = await api.patch<AutoRechargeSettings>('/credits/auto-recharge', settings);
    return response.data;
  }

  /**
   * Get credit alerts
   */
  async getAlerts(): Promise<CreditAlert[]> {
    const response = await api.get<CreditAlert[]>('/credits/alerts');
    return response.data;
  }

  /**
   * Mark alert as read
   */
  async markAlertAsRead(alertId: string): Promise<CreditAlert> {
    const response = await api.post<CreditAlert>(`/credits/alerts/${alertId}/read`);
    return response.data;
  }

  /**
   * Dismiss alert
   */
  async dismissAlert(alertId: string): Promise<CreditAlert> {
    const response = await api.post<CreditAlert>(`/credits/alerts/${alertId}/dismiss`);
    return response.data;
  }

  /**
   * Get billing info
   */
  async getBillingInfo(): Promise<BillingInfo> {
    const response = await api.get<BillingInfo>('/credits/billing-info');
    return response.data;
  }

  /**
   * Update billing info
   */
  async updateBillingInfo(data: Partial<BillingInfo>): Promise<BillingInfo> {
    const response = await api.patch<BillingInfo>('/credits/billing-info', data);
    return response.data;
  }

  /**
   * Get payment methods
   */
  async getPaymentMethods(): Promise<PaymentMethodData[]> {
    const response = await api.get<PaymentMethodData[]>('/credits/payment-methods');
    return response.data;
  }

  /**
   * Add payment method
   */
  async addPaymentMethod(data: {
    stripe_payment_method_id: string;
    billing_name: string;
    billing_email?: string;
    set_as_default?: boolean;
  }): Promise<PaymentMethodData> {
    const response = await api.post<PaymentMethodData>('/credits/payment-methods', data);
    return response.data;
  }

  /**
   * Delete payment method
   */
  async deletePaymentMethod(paymentMethodId: string): Promise<void> {
    await api.delete(`/credits/payment-methods/${paymentMethodId}`);
  }

  /**
   * Set default payment method
   */
  async setDefaultPaymentMethod(paymentMethodId: string): Promise<PaymentMethodData> {
    const response = await api.post<PaymentMethodData>(
      `/credits/payment-methods/${paymentMethodId}/set-default`
    );
    return response.data;
  }

  /**
   * Request refund
   */
  async requestRefund(transactionId: string, reason: string): Promise<CreditTransaction> {
    const response = await api.post<CreditTransaction>(
      `/credits/transactions/${transactionId}/refund`,
      { reason }
    );
    return response.data;
  }

  /**
   * Export transactions
   */
  async exportTransactions(
    filters?: CreditFilters,
    format: 'csv' | 'xlsx' = 'xlsx'
  ): Promise<Blob> {
    const response = await api.post(
      '/credits/transactions/export',
      { filters, format },
      { responseType: 'blob' }
    );
    return response.data;
  }

  /**
   * Get credit summary
   */
  async getSummary(): Promise<{
    balance: CreditBalance;
    recent_transactions: CreditTransaction[];
    usage_this_month: number;
    spend_this_month: number;
    alerts: CreditAlert[];
  }> {
    const response = await api.get('/credits/summary');
    return response.data;
  }

  /**
   * Estimate cost
   */
  async estimateCost(category: string, quantity: number): Promise<{
    credits: number;
    cost_usd: number;
  }> {
    const response = await api.post('/credits/estimate', { category, quantity });
    return response.data;
  }

  /**
   * Transfer credits (admin only)
   */
  async transferCredits(
    toOrganizationId: string,
    amount: number,
    reason: string
  ): Promise<CreditTransaction> {
    const response = await api.post<CreditTransaction>('/credits/transfer', {
      to_organization_id: toOrganizationId,
      amount,
      reason,
    });
    return response.data;
  }

  /**
   * Add bonus credits (admin only)
   */
  async addBonusCredits(
    organizationId: string,
    amount: number,
    reason: string
  ): Promise<CreditTransaction> {
    const response = await api.post<CreditTransaction>('/credits/bonus', {
      organization_id: organizationId,
      amount,
      reason,
    });
    return response.data;
  }

  /**
   * Get credit pricing
   */
  async getPricing(): Promise<{
    base_rate: number;
    volume_discounts: { min_credits: number; discount_percentage: number }[];
    category_rates: Record<string, number>;
  }> {
    const response = await api.get('/credits/pricing');
    return response.data;
  }

  /**
   * Create Stripe checkout session
   */
  async createCheckoutSession(packageId: string): Promise<{
    session_id: string;
    url: string;
  }> {
    const response = await api.post('/credits/checkout', { package_id: packageId });
    return response.data;
  }

  /**
   * Verify payment
   */
  async verifyPayment(sessionId: string): Promise<{
    success: boolean;
    transaction: CreditTransaction;
  }> {
    const response = await api.post('/credits/verify-payment', { session_id: sessionId });
    return response.data;
  }
}

export const creditService = new CreditService();

