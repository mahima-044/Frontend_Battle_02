/* eslint-disable no-restricted-globals */

// Type annotations inside worker thread
interface Project {
  internal_uid: string;
  project_id: string;
  company_id: string;
  project_name: string;
  project_status: 'Active' | 'Completed' | 'Planned';
  industry: string;
  country: string;
  annual_revenue_usd: number;
  roi_percent: number;
  robots_deployed: number;
  employee_count: number;
  customer_count: number;
  [key: string]: any;
}

interface AnalyticsPayload {
  revenueByIndustry: { labels: string[]; values: number[] };
  roiBuckets: { labels: string[]; values: number[] };
  countryDistribution: { labels: string[]; values: number[] };
  statusBreakdown: { labels: string[]; values: number[] };
}

self.onmessage = (event: MessageEvent<{ jobId: number; projects: Project[] }>) => {
  const { jobId, projects } = event.data;

  // Setup maps for aggregation
  const industryRevMap: Record<string, number> = {};
  const countryCountMap: Record<string, number> = {};
  const statusCountMap: Record<string, number> = {
    Active: 0,
    Completed: 0,
    Planned: 0,
  };

  const roiCounts = {
    '<100%': 0,
    '100-150%': 0,
    '150-200%': 0,
    '200-250%': 0,
    '250%+': 0,
  };

  const len = projects.length;

  // Single-pass O(N) aggregation loop
  for (let i = 0; i < len; i++) {
    const p = projects[i];

    // 1. Revenue by Industry
    const ind = p.industry || 'Other';
    industryRevMap[ind] = (industryRevMap[ind] || 0) + (p.annual_revenue_usd || 0);

    // 2. Project counts by Country
    const country = p.country || 'Unknown';
    countryCountMap[country] = (countryCountMap[country] || 0) + 1;

    // 3. Project status breakdown
    const status = p.project_status;
    if (status in statusCountMap) {
      statusCountMap[status]++;
    } else {
      statusCountMap[status] = (statusCountMap[status] || 0) + 1;
    }

    // 4. ROI histogram buckets
    const roi = p.roi_percent || 0;
    if (roi < 100) {
      roiCounts['<100%']++;
    } else if (roi < 150) {
      roiCounts['100-150%']++;
    } else if (roi < 200) {
      roiCounts['150-200%']++;
    } else if (roi < 250) {
      roiCounts['200-250%']++;
    } else {
      roiCounts['250%+']++;
    }
  }

  // Format industry revenue metrics (Sort by revenue descending for premium presentation)
  const industryEntries = Object.entries(industryRevMap).sort((a, b) => b[1] - a[1]);
  const industryLabels = industryEntries.map((x) => x[0]);
  const industryValues = industryEntries.map((x) => x[1]);

  // Format Top 10 Countries by Project Count
  const countrySorted = Object.entries(countryCountMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);
  const countryLabels = countrySorted.map((x) => x[0]);
  const countryValues = countrySorted.map((x) => x[1]);

  // Format ROI buckets
  const roiLabels = Object.keys(roiCounts);
  const roiValues = Object.values(roiCounts);

  // Format Status breakdown
  const statusLabels = Object.keys(statusCountMap);
  const statusValues = Object.values(statusCountMap);

  const payload: AnalyticsPayload = {
    revenueByIndustry: { labels: industryLabels, values: industryValues },
    roiBuckets: { labels: roiLabels, values: roiValues },
    countryDistribution: { labels: countryLabels, values: countryValues },
    statusBreakdown: { labels: statusLabels, values: statusValues },
  };

  self.postMessage({ jobId, payload });
};
