export interface Issue {
  id: string;
  title: string;
  room: string;
  priority: string;
  status: string;
}

export interface Technician {
  id: string;
  name: string | null | undefined;
  phone: string;
  specialties: string[];
  issues: Issue[];
}

export interface FilterState {
  statuses: string[];
  priorities: string[];
  typeId: string;
  keyword: string;
  dateFrom: string;
  dateTo: string;
}
