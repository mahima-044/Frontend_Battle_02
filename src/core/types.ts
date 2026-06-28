/**
 * Represents a single RPA project from the automation_projects.csv dataset.
 */
export interface Project {
  internal_uid: string;
  project_id: string;
  company_id: string;
  project_name: string;
  start_date: string;
  completion_date: string;
  project_status: 'Active' | 'Completed' | 'Planned';
  automation_type: string;
  robots_deployed: number;
  budget_usd: number;
  annual_savings_usd: number;
  roi_percent: number;
  department: string;
  implementation_partner: string;
  country: string;
  industry: string;
  employee_hours_saved: number;
  ai_enabled: 'Yes' | 'No';
  cloud_deployment: 'Yes' | 'No';

  // Injected telemetry properties to prevent NaN during stream mutations
  annual_revenue_usd: number;
  employee_count: number;
  customer_count: number;
  founded_year: number;
  market_share_percent: number;

  // Search indexing token for fast search execution
  searchToken: string;
}

/**
 * Represents the streaming batch telemetry updates received from dataStream.js.
 */
export interface TelemetryUpdate {
  internal_uid: string;
  annual_revenue_usd?: number;
  employee_count?: number;
  customer_count?: number;
  market_share_percent?: number;
  // Allow index signatures for dynamic properties mutated by the stream harness
  [key: string]: string | number | boolean | undefined;
}

/**
 * Represents the aggregated system metrics computed via incremental deltas.
 */
export interface DashboardMetrics {
  totalSavings: number;
  averageRoi: number;
  activeProjects: number;
  robotCount: number;
  totalRoiSum: number; // Helper property to maintain precision for average calculations
  totalProjectCount: number;
  totalRevenue: number;   // Mutating telemetry metric
  totalCustomers: number; // Mutating telemetry metric
}
