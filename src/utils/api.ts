export const BASE_URL = 'http://127.0.0.1:8000';

export interface SaveTemplatePayload {
	template_name: string;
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
		const err = await res.text();
		throw new Error(err || 'Failed to save template');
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


