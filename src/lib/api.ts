export const BASE_URL = 'http://127.0.0.1:8000';

export interface SaveTemplatePayload {
	Template_name: string; 
	Budget: number;
	Target_location: string;
	keywords: string;
	Ad_headline: string;
	Ad_description: string;
	user_id: string;
}

export interface SaveTemplateResponse {
	message: string;
	template_id: string;
	template_name: string;
}

export interface BulkCreatePayload {
	template_name: string;
	budget_per_campaign: number;
	number_of_campaigns: number;
}

export interface BulkCreateResponse {
	message: string;
	campaigns: Array<{
		campaign_resource_name: string;
		name: string;
		budget: string;
	}>;
}

export function getRequiredIds() {
	if (typeof window === 'undefined') throw new Error('Must be used in browser');
	const mccId = localStorage.getItem('selectedCustomer');
	const customerId = localStorage.getItem('selectedSubAccount');
	if (!mccId || !customerId) {
		throw new Error('MCC or Customer ID missing in localStorage');
	}
	return { mccId, customerId };
}

export async function saveTemplate(payload: SaveTemplatePayload): Promise<SaveTemplateResponse> {
	const url = `${BASE_URL}/campaign/save-template`;
	const res = await fetch(url, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(payload),
	});
	if (!res.ok) {
		const errorText = await res.text();
		let errorMessage = errorText || 'Failed to save template';
		
		// Try to parse JSON error response
		try {
			const errorData = JSON.parse(errorText);
			if (errorData.detail) {
				if (Array.isArray(errorData.detail)) {
					// Validation errors from FastAPI
					errorMessage = errorData.detail
						.map((err: any) => `${err.loc?.slice(1).join('.') || 'field'}: ${err.msg}`)
						.join(', ');
				} else if (typeof errorData.detail === 'string') {
					errorMessage = errorData.detail;
				}
			} else if (errorData.message) {
				errorMessage = errorData.message;
			}
		} catch {
			// Keep original error text if JSON parsing fails
		}
		
		throw new Error(errorMessage);
	}
	return res.json();
}

export async function bulkCreateCampaigns(data: BulkCreatePayload): Promise<BulkCreateResponse> {
	const { mccId, customerId } = getRequiredIds();
	const url = `${BASE_URL}/campaign/bulk-create?customer_id=${encodeURIComponent(customerId)}&mcc_id=${encodeURIComponent(mccId)}`;
	const res = await fetch(url, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(data),
	});
	if (!res.ok) {
		const err = await res.text();
		throw new Error(err || 'Failed to create bulk campaigns');
	}
	return res.json();
}

export interface PerformanceData {
	id: string;
	user_id: string;
	customer_id: string;
	campaign_id: string;
	campaign_name: string;
	date: string;
	impressions: number;
	clicks: number;
	cost_micros: number;
	conversions: number;
	created_at: string;
}

export interface PerformanceResponse {
	performance: PerformanceData[];
}

export interface BudgetData {
	id: string;
	name: string;
	amount_micros: number;
}

export interface BudgetsResponse {
	budgets: BudgetData[];
}

export interface AdjustBudgetParams {
	mccId: string;
	customerId: string;
	campaignName: string;
	newBudget: number;
}

export interface AdjustBudgetResponse {
	message: string;
	success?: boolean;
}

export async function adjustCampaignBudget({ mccId, customerId, campaignName, newBudget }: AdjustBudgetParams): Promise<AdjustBudgetResponse> {
	const url = new URL(`${BASE_URL}/campaign/adjust-budget`);
	url.searchParams.set('mcc_id', mccId);
	url.searchParams.set('customer_id', customerId);
	url.searchParams.set('campaign_name', campaignName);
	url.searchParams.set('new_budget', String(newBudget));

	const res = await fetch(url.toString(), {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
	});
	if (!res.ok) {
		const err = await res.text();
		throw new Error(err || 'Failed to adjust budget');
	}
	return res.json();
}

export async function getPerformanceData(userId: string): Promise<PerformanceResponse> {
	const url = `${BASE_URL}/campaign/performance/fetch?user_id=${encodeURIComponent(userId)}`;
	const res = await fetch(url, {
		method: 'GET',
		headers: { 'Content-Type': 'application/json' },
	});
	if (!res.ok) {
		const err = await res.text();
		throw new Error(err || 'Failed to fetch performance data');
	}
	return res.json();
}

// Auto-Manage SSE types and helper
export interface AutoManageEventPayload {
    timestamp: string;
    paused: Array<{
        customer_id: string;
        campaign_id: string;
        campaign_name: string;
        reason?: string;
    }>;
    resumed: Array<{
        customer_id: string;
        campaign_id: string;
        campaign_name: string;
        reason?: string;
    }>;
    errors: any[];
}

export function openAutoManageStream({
    mccId,
    customerId,
    thresholdPercent,
    onMessage,
    onError,
}: {
    mccId: string;
    customerId?: string;
    thresholdPercent?: number;
    onMessage: (data: AutoManageEventPayload) => void;
    onError?: (error: any) => void;
}) {
    // Note: backend example used localhost; unify via BASE_URL host
    const base = BASE_URL || 'http://localhost:8000';
    const url = new URL(`${base}/campaign/auto_manage_campaigns`);
    url.searchParams.set('mcc_id', mccId);
    if (customerId) {
        url.searchParams.set('customer_id', customerId);
    }
    if (typeof thresholdPercent === 'number' && !Number.isNaN(thresholdPercent)) {
        // keep existing logic name and also provide generic 'threshold' for compatibility
    url.searchParams.set('threshold_percent', String(thresholdPercent));
        url.searchParams.set('threshold', String(thresholdPercent));
    }

    const es = new EventSource(url.toString());
    es.onmessage = (evt) => {
        try {
            const data: AutoManageEventPayload = JSON.parse(evt.data);
            onMessage(data);
        } catch (e) {
            onError?.(e);
        }
    };
    es.onerror = (err) => {
        onError?.(err);
    };

    return () => {
        es.close();
    };
}

// Keyword Optimization fetch helper
export interface KeywordOptimizationCheckedKeyword {
    customer_id: string;
    keyword_id: number;
    keyword: string;
    spent_usd: number;
    clicks: number;
    conversions: number;
    bid_usd: number;
    action: string;
}

export interface KeywordOptimizationResponse {
    paused_keywords: any[];
    bid_increased_keywords: any[];
    checked_keywords: KeywordOptimizationCheckedKeyword[];
    errors: any[];
}

export async function fetchKeywordOptimization({
    spendThreshold,
    clickThreshold,
}: {
    spendThreshold: number;
    clickThreshold: number;
}): Promise<KeywordOptimizationResponse> {
    const base = BASE_URL || 'http://127.0.0.1:8000';
    const url = new URL(`${base}/campaign/keyword_optimization_stream`);
    // include mcc_id and customer_id so backend can scope the data
    // Strict: if IDs are missing, fail fast instead of sending incomplete requests
    const { mccId, customerId } = getRequiredIds();
    url.searchParams.set('mcc_id', mccId);
    url.searchParams.set('customer_id', customerId);
    url.searchParams.set('spend_threshold', String(spendThreshold));
    // url.searchParams.set('click_threshold', String(clickThreshold)); // commented per request: only send spend threshold
    // also include unified 'threshold' for compatibility if backend reads a single threshold
    // url.searchParams.set('threshold', String(spendThreshold));

    // Debug: confirm final URL
    try { console.log('Keyword Optimization URL:', url.toString()); } catch {}
    const res = await fetch(url.toString(), { method: 'GET', headers: { 'Content-Type': 'application/json' } });
    if (!res.ok) {
        const err = await res.text();
        try { console.error('Keyword Optimization API error:', res.status, err); } catch {}
        throw new Error(err || 'Failed to fetch keyword optimization data');
    }
    const json = await res.json();
    try { console.log('Keyword Optimization API ok:', json); } catch {}
    return json;
}

// Keyword Optimization SSE (stream)
export interface KeywordOptimizationStreamPayload {
  customer_id?: string;
  campaigns?: any[]; 
  checked_keywords?: KeywordOptimizationCheckedKeyword[];
  errors?: any[];
}

export function openKeywordOptimizationStream({
  mccId,
  customerId,
  spendThreshold,
  onMessage,
  onError,
}: {
  mccId: string;
  customerId?: string;
  spendThreshold?: number;
  onMessage: (data: KeywordOptimizationStreamPayload) => void;
  onError?: (error: any) => void;
}) {
  const base = BASE_URL || 'http://127.0.0.1:8000';
  const url = new URL(`${base}/campaign/keyword_optimization_stream`);
  url.searchParams.set('mcc_id', mccId);
  if (customerId) url.searchParams.set('customer_id', customerId);
  if (typeof spendThreshold === 'number') url.searchParams.set('spend_threshold', String(spendThreshold));

  const es = new EventSource(url.toString());
  es.onmessage = (evt) => {
    try {
      const data: KeywordOptimizationStreamPayload = JSON.parse(evt.data);
      onMessage(data);
    } catch (e) {
      onError?.(e);
    }
  };
  es.onerror = (err) => {
    onError?.(err);
  };
  return () => es.close();
}

export async function getBudgets(): Promise<BudgetsResponse> {
	const { mccId, customerId } = getRequiredIds();
	const url = `${BASE_URL}/campaign/budgets?customer_id=${encodeURIComponent(customerId)}&mcc_id=${encodeURIComponent(mccId)}`;
	const res = await fetch(url, {
		method: 'GET',
		headers: { 'Content-Type': 'application/json' },
	});
	if (!res.ok) {
		const err = await res.text();
		throw new Error(err || 'Failed to fetch budgets');
	}
	return res.json();
}

// Live Performance SSE types and helper
export interface LivePerformanceTotals {
    clicks: string;
    impressions: string;
    cost: string;
    conversions: string;
    ctr: string;
    avg_cpc: string;
    cost_per_conversion: string;
}

export interface LivePerformanceCampaignRow {
    id: number;
    name: string;
    clicks: string;
    impressions: string;
    cost: string;
    conversions: string;
    ctr: string;
    avg_cpc: string;
    cost_per_conversion: string;
}

export interface LivePerformanceEvent {
    campaign_name: string; // specific name or "ALL_CAMPAIGNS"
    totals: LivePerformanceTotals;
    campaigns: LivePerformanceCampaignRow[];
    timestamp: string; // "YYYY-MM-DD HH:mm:ss"
}

export interface OpenLivePerformanceParams {
    mccId: string;
    customerId: string;
    campaignName?: string;
    onMessage: (data: LivePerformanceEvent) => void;
    onError?: (error: any) => void;
}

/**
 * Opens a Server-Sent Events stream to live performance endpoint.
 * Returns a cleanup function to close the stream.
 */
export function openLivePerformanceStream(params: OpenLivePerformanceParams) {
    const { mccId, customerId, campaignName, onMessage, onError } = params;
    const url = new URL(`${BASE_URL}/campaign/live_performance`);
    url.searchParams.set('mcc_id', mccId);
    url.searchParams.set('customer_id', customerId);
    if (campaignName && campaignName.trim().length > 0) {
        url.searchParams.set('campaign_name', campaignName.trim());
    }

    const es = new EventSource(url.toString());
    es.onmessage = (evt) => {
        try {
            const data: LivePerformanceEvent = JSON.parse(evt.data);
            onMessage(data);
        } catch (e) {
            onError?.(e);
        }
    };
    es.onerror = (err) => {
        onError?.(err);
    };

    return () => {
        es.close();
    };
}


export async function fetchCampaignPerformance({
  mccId,
  customerId,
  startDate,
  endDate,
  campaignName,
}: {
  mccId: string;
  customerId: string;
  startDate?: string;
  endDate?: string;
  campaignName?: string;
}) {
  const url = new URL("http://127.0.0.1:8000/campaign/campaign_performance");

  url.searchParams.set("mcc_id", mccId);
  url.searchParams.set("customer_id", customerId)
//   if (customerId) url.searchParams.set("customer_id", customerId);

  // default dates agar user na bheje
  url.searchParams.set("start_date", startDate || "2025-01-01");
  url.searchParams.set("end_date", endDate || "2025-01-31");

  if (campaignName) url.searchParams.set("campaign_name", campaignName);

  try {
    const res = await fetch(url.toString());

    if (!res.ok) {
      const errorText = await res.text();
      console.error("Fetch error:", res.status, errorText);
      throw new Error(`Failed to fetch campaign performance: ${res.status}`);
    }

    return await res.json();
  } catch (err) {
    console.error("Request failed:", err);
    throw err;
  }
}

// Disapproval Detection SSE types and helper
export interface DisapprovalCheckedEntity {
  customer_id: string;
  entity_id: string;
  name: string;
  status: number;
}

export interface DisapprovalAlert {
  customer_id: string;
  campaign_id: string;
  ad_group_id: string;
  ad_id: string;
  name: string;
  reasons: string[];
}

export interface DisapprovalEventPayload {
  checked_entities: DisapprovalCheckedEntity[];
  disapproved_entities: DisapprovalAlert[];
  errors: any[];
}

export function openDisapprovalDetectionStream({
  mccId,
  customerId,
  onMessage,
  onError,
}: {
  mccId: string;
  customerId?: string;
  onMessage: (data: DisapprovalEventPayload) => void;
  onError?: (error: any) => void;
}) {
  const base = BASE_URL || 'http://127.0.0.1:8000';
  const url = new URL(`${base}/disapproval_detection_stream`);
  url.searchParams.set('mcc_id', mccId);
  if (customerId) url.searchParams.set('customer_id', customerId);

  const es = new EventSource(url.toString());
  es.onmessage = (evt) => {
    try {
      const data: DisapprovalEventPayload = JSON.parse(evt.data);
      onMessage(data);
    } catch (e) {
      onError?.(e);
    }
  };
  es.onerror = (err) => {
    onError?.(err);
  };

  return () => {
    es.close();
  };
}

// Thresholds and Keyword Matrices endpoints
export interface SaveThresholdsPayload {
  campaign_id: string;
  threshold_percent?: number;
  budget?: number;
  business_hour_start?: string;
  business_hour_end?: string;
  weekend_pause?: boolean;
  resume_on_month_start?: boolean;
}

export interface SaveKeywordMatricesPayload {
  campaign_id: string;
  spend_threshold?: number;
  click_threshold?: number;
  conversion_threshold?: number;
  time_period_days?: number;
  max_bid_increase_percent?: number;
  max_bid_allowed?: number;
}

export async function saveThresholds(payload: SaveThresholdsPayload) {
  const url = `${BASE_URL}/campaign/save_thresholds`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || 'Failed to save thresholds');
  }
  return res.json();
}

export async function saveKeywordMatrices(payload: SaveKeywordMatricesPayload) {
  const url = `${BASE_URL}/campaign/save_keyword_metrices`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || 'Failed to save keyword matrices');
  }
  return res.json();
}
