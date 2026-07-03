import type { Database } from './database';

export type Employee = Database['public']['Tables']['profiles']['Row'];
export type EmployeeInsert = Database['public']['Tables']['profiles']['Insert'];
export type EmployeeUpdate = Database['public']['Tables']['profiles']['Update'];

export interface EmployeeFilters {
  search: string;
  department: string | null;
  role: string | null;
  isActive: boolean | null;
}

export interface EmployeePagination {
  page: number;
  pageSize: number;
  total: number;
}
