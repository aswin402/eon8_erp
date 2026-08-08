import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { EmployeeFilters } from '@/types/employee';
import type { CreateEmployeeValues, UpdateEmployeeValues } from '@/validators/employee';
import { toast } from 'sonner';

const EMPLOYEES_KEY = ['employees'];

// Fetch all employees with filters
export function useEmployees(filters?: EmployeeFilters) {
  return useQuery({
    queryKey: [...EMPLOYEES_KEY, filters],
    queryFn: async () => {
      let query = supabase
        .from('profiles')
        .select('*', { count: 'exact' })
        .order('full_name', { ascending: true });

      if (filters?.search) {
        query = query.or(
          `full_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%`
        );
      }
      if (filters?.department) {
        query = query.eq('department', filters.department);
      }
      if (filters?.role) {
        query = query.eq('role', filters.role);
      }
      if (filters?.isActive !== null && filters?.isActive !== undefined) {
        query = query.eq('is_active', filters.isActive);
      }

      const { data, error, count } = await query;
      if (error) throw error;
      return { data: data ?? [], count: count ?? 0 };
    },
  });
}

// Fetch single employee
export function useEmployee(id: string) {
  return useQuery({
    queryKey: [...EMPLOYEES_KEY, id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });
}

// Create employee (admin invites via Supabase Auth + profile)
export function useCreateEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: CreateEmployeeValues) => {
      // Step 1: Create auth user via Supabase Admin API
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: values.email,
        password: values.password,
        email_confirm: true,
        user_metadata: {
          full_name: values.full_name,
          role: values.role,
        },
      });
      if (authError) throw authError;

      // Step 2: Update the auto-created profile with extra fields
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          department: values.department || null,
          designation: values.designation || null,
          phone: values.phone || null,
          date_of_birth: values.date_of_birth || null,
          date_of_join: values.date_of_join || null,
        })
        .eq('id', authData.user.id);
      if (profileError) throw profileError;

      return authData.user;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EMPLOYEES_KEY });
      toast.success('Employee created successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to create employee: ${error.message}`);
    },
  });
}

// Update employee
export function useUpdateEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, values }: { id: string; values: UpdateEmployeeValues }) => {
      const { data, error } = await supabase
        .from('profiles')
        .update(values)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: EMPLOYEES_KEY });
      queryClient.setQueryData([...EMPLOYEES_KEY, data.id], data);
      toast.success('Employee updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update employee: ${error.message}`);
    },
  });
}

// Delete (deactivate) employee
export function useDeleteEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('profiles')
        .update({ is_active: false })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EMPLOYEES_KEY });
      toast.success('Employee deactivated');
    },
    onError: (error: Error) => {
      toast.error(`Failed to deactivate employee: ${error.message}`);
    },
  });
}

// Hard Delete employee record
export function useHardDeleteEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EMPLOYEES_KEY });
      toast.success('Employee record permanently deleted');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete employee: ${error.message}`);
    },
  });
}

