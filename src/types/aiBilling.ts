export interface AiPlan {
  id: number;
  code: string;
  name: string;
  currency: string;
  basePrice: number;
  includedCredits: number;
  durationDays: number;
  monthlyRequestLimit: number;
  maxRequestsPerMinute: number;
  maxInputTokens: number;
  maxOutputTokens: number;
  isPrepaidOnly: boolean;
  isActive?: boolean;
}

export interface AiSubscription {
  id?: number;
  planId?: number;
  planCode?: string;
  planName?: string;
  status: "Active" | "Pending" | "Cancelled" | "Expired" | string;
  startDate?: string;
  endDate?: string;
  cancelAtPeriodEnd?: boolean;
  currency?: string;
  plan?: AiPlan;
}

export interface AiBillingCheckoutResponse {
  paymentIntentId?: string;
  providerReference?: string;
  checkoutUrl?: string;
  currency?: string;
  amount?: number;
  status?: string;
}

export interface AiWallet {
  currency: string;
  availableBalance: number;
  reservedBalance: number;
  totalBalance: number;
}

export interface AiLedgerEntry {
  id: number;
  createdAt: string;
  type: string; // Credit, Debit, Reservation, Release
  amount: number;
  currency: string;
  balanceAfter: number;
  description?: string;
  reference?: string;
}

export interface AiBillingUsageEntry {
  id: number;
  createdAt: string;
  operation?: string;
  model?: string;
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  providerCost?: number;
  tenantCharge?: number;
  status?: string;
  reservedAmount?: number;
}

export interface AiRateCard {
  id?: number;
  model: string;
  currency: string;
  inputCostPerMillion: number;
  outputCostPerMillion: number;
  inputPricePerMillion: number;
  outputPricePerMillion: number;
  version: string;
  effectiveFromUtc: string;
}

