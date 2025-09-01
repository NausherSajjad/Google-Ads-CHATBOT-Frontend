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
