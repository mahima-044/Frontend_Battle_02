import { Project } from '../core/types';

/**
 * Parses the raw CSV text from automation_projects.csv and returns an array of strongly typed Project objects.
 * Matches the splitting and trimming behavior of the organizer's parser in dataStream.js,
 * while performing strict type casting for numeric fields and injecting telemetry defaults
 * to prevent NaN values when updates arrive.
 *
 * @param csvText - The raw content of the CSV file.
 * @returns An array of parsed and fully typed Project records.
 */
export function parseCSV(csvText: string): Project[] {
  const lines = csvText.trim().split('\n');
  if (lines.length <= 1) return [];

  // Determine separator (comma or tab) matching the dataStream.js detector
  const isTabSeparated = lines[0].split('\t').length > lines[0].split(',').length;
  const headers = isTabSeparated
    ? lines[0].split('\t').map(h => h.trim())
    : lines[0].split(',').map(h => h.trim());

  const parsedProjects: Project[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const values = isTabSeparated ? line.split('\t') : line.split(',');

    if (values.length === headers.length) {
      // Primary key matches dataStream.js tracking key
      const internal_uid = `uid-row-${i}`;
      const rawObject: Record<string, string> = { internal_uid };

      // Map columns exactly as parsed from the headers
      headers.forEach((header, index) => {
        rawObject[header] = values[index].trim();
      });

      // Typecast numerical columns for sorting, aggregation, and display
      const robots_deployed = parseInt(rawObject['robots_deployed'], 10) || 0;
      const budget_usd = parseInt(rawObject['budget_usd'], 10) || 0;
      const annual_savings_usd = parseInt(rawObject['annual_savings_usd'], 10) || 0;
      const roi_percent = parseFloat(rawObject['roi_percent']) || 0;
      const employee_hours_saved = parseInt(rawObject['employee_hours_saved'], 10) || 0;

      // Inject telemetry defaults to avoid NaN operations inside dataStream.js mutations
      // Using reproducible/stable distributions or standard fallback constants
      const annual_revenue_usd = 2000000 + (i % 500) * 10000;
      const employee_count = 50 + (i % 250);
      const customer_count = 10 + (i % 100);
      const founded_year = 1995 + (i % 30);
      const market_share_percent = parseFloat((0.1 + (i % 50) * 0.05).toFixed(4));

      // Build a unified pre-tokenized search string to optimize client-side lookup operations
      const searchToken = [
        rawObject['project_id'] || '',
        rawObject['project_name'] || '',
        rawObject['department'] || '',
        rawObject['implementation_partner'] || '',
        rawObject['country'] || '',
        rawObject['industry'] || '',
        rawObject['automation_type'] || ''
      ].join(' ').toLowerCase();

      const project: Project = {
        internal_uid,
        project_id: rawObject['project_id'] || '',
        company_id: rawObject['company_id'] || '',
        project_name: rawObject['project_name'] || '',
        start_date: rawObject['start_date'] || '',
        completion_date: rawObject['completion_date'] || '',
        project_status: (rawObject['project_status'] || 'Active') as Project['project_status'],
        automation_type: rawObject['automation_type'] || '',
        robots_deployed,
        budget_usd,
        annual_savings_usd,
        roi_percent,
        department: rawObject['department'] || '',
        implementation_partner: rawObject['implementation_partner'] || '',
        country: rawObject['country'] || '',
        industry: rawObject['industry'] || '',
        employee_hours_saved,
        ai_enabled: (rawObject['ai_enabled'] === 'Yes' ? 'Yes' : 'No'),
        cloud_deployment: (rawObject['cloud_deployment'] === 'Yes' ? 'Yes' : 'No'),
        annual_revenue_usd,
        employee_count,
        customer_count,
        founded_year,
        market_share_percent,
        searchToken,
      };

      parsedProjects.push(project);
    }
  }

  return parsedProjects;
}
