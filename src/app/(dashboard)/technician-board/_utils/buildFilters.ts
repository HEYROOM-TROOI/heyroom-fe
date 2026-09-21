/**
 * Build filters string for incidents API based on selected criteria
 * Following the syntax from incidents-filtering.md
 */

export interface FilterOptions {
  technicianId?: string;
  statuses?: string[];
  priorities?: string[];
  typeId?: string;
  keyword?: string;
  dateFrom?: string; // YYYY-MM-DD
  dateTo?: string; // YYYY-MM-DD
}

export function buildIncidentFilters(options: FilterOptions): string {
  const parts: string[] = [];

  // Filter by technician
  if (options.technicianId) {
    parts.push(`technician_id==${options.technicianId}`);
  }

  // Filter by statuses (OR)
  if (options.statuses && options.statuses.length > 0) {
    if (options.statuses.length === 1) {
      parts.push(`status==${options.statuses[0]}`);
    } else {
      parts.push(`status==(${options.statuses.join("|")})`);
    }
  }

  // Filter by priorities (OR)
  if (options.priorities && options.priorities.length > 0) {
    if (options.priorities.length === 1) {
      parts.push(`priority==${options.priorities[0]}`);
    } else {
      parts.push(`priority==(${options.priorities.join("|")})`);
    }
  }

  // Filter by incident type
  if (options.typeId) {
    parts.push(`type_id==${options.typeId}`);
  }

  // Search by keyword in title
  if (options.keyword) {
    parts.push(`title@=${options.keyword}`);
  }

  // Filter by date range
  if (options.dateFrom && options.dateTo) {
    parts.push(`created_at[]=(${options.dateFrom} - ${options.dateTo})`);
  }

  // Always exclude deleted records
  parts.push("deleted_at==null");

  return parts.join(",");
}
