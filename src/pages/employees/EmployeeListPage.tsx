import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';
import { useEmployees, useCreateEmployee, useUpdateEmployee, useDeleteEmployee } from '@/hooks/useEmployees';
import { createEmployeeSchema, updateEmployeeSchema, type CreateEmployeeValues, type UpdateEmployeeValues } from '@/validators/employee';
import type { EmployeeFilters } from '@/types/employee';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, Search, UserPlus, Mail, Eye, Edit2, Trash2, Check } from 'lucide-react';

export default function EmployeeListPage() {
  const { isAdmin, profile: currentUserProfile } = useAuth();
  const navigate = useNavigate();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Filters State
  const [filters, setFilters] = useState<EmployeeFilters>({
    search: '',
    department: null,
    role: null,
    isActive: true,
  });

  const { data: employeesData, isLoading } = useEmployees(filters);
  const createEmployeeMutation = useCreateEmployee();
  const updateEmployeeMutation = useUpdateEmployee();
  const deleteEmployeeMutation = useDeleteEmployee();

  const [editingEmployee, setEditingEmployee] = useState<any | null>(null);
  const [deactivatingEmployee, setDeactivatingEmployee] = useState<any | null>(null);

  // Create Form Hook
  const form = useForm<CreateEmployeeValues>({
    resolver: zodResolver(createEmployeeSchema),
    defaultValues: {
      email: '',
      full_name: '',
      password: '',
      role: 'employee',
      department: '',
      designation: '',
      phone: '',
      date_of_birth: '',
      date_of_join: new Date().toISOString().split('T')[0],
    },
  });

  // Edit Form Hook
  const updateForm = useForm<UpdateEmployeeValues>({
    resolver: zodResolver(updateEmployeeSchema),
    defaultValues: {
      full_name: '',
      role: 'employee',
      department: '',
      designation: '',
      phone: '',
      date_of_birth: '',
      date_of_join: '',
      is_active: true,
    },
  });

  useEffect(() => {
    if (editingEmployee) {
      updateForm.reset({
        full_name: editingEmployee.full_name,
        role: editingEmployee.role,
        department: editingEmployee.department || '',
        designation: editingEmployee.designation || '',
        phone: editingEmployee.phone || '',
        date_of_birth: editingEmployee.date_of_birth || '',
        date_of_join: editingEmployee.date_of_join || '',
        is_active: editingEmployee.is_active,
      });
    }
  }, [editingEmployee]);

  const onSubmit = async (values: CreateEmployeeValues) => {
    try {
      await createEmployeeMutation.mutateAsync(values);
      setIsDialogOpen(false);
      form.reset();
    } catch (err: any) {
      // Error handled by hook mutation
    }
  };

  const onEditSubmit = async (values: UpdateEmployeeValues) => {
    if (!editingEmployee) return;
    try {
      await updateEmployeeMutation.mutateAsync({ id: editingEmployee.id, values });
      setEditingEmployee(null);
    } catch (err: any) {
      // Error handled by hook
    }
  };

  const handleDeactivate = async () => {
    if (!deactivatingEmployee) return;
    try {
      await deleteEmployeeMutation.mutateAsync(deactivatingEmployee.id);
      setDeactivatingEmployee(null);
    } catch (err: any) {
      // Error handled by hook
    }
  };

  const handleReactivate = async (emp: any) => {
    try {
      await updateEmployeeMutation.mutateAsync({
        id: emp.id,
        values: {
          full_name: emp.full_name,
          is_active: true,
        },
      });
    } catch (err: any) {
      // Error handled by hook
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters((prev) => ({ ...prev, search: e.target.value }));
  };

  const handleDepartmentChange = (val: string | null) => {
    setFilters((prev) => ({
      ...prev,
      department: val === 'all' || val === null ? null : val,
    }));
  };

  const handleRoleChange = (val: string | null) => {
    setFilters((prev) => ({
      ...prev,
      role: val === 'all' || val === null ? null : val,
    }));
  };

  const handleStatusChange = (val: string | null) => {
    setFilters((prev) => ({
      ...prev,
      isActive: val === 'all' || val === null ? null : val === 'active',
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Employee Directory</h1>
          <p className="text-muted-foreground text-sm mt-1">View and manage team member records and access controls.</p>
        </div>
        {isAdmin && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger render={
              <Button className="flex items-center gap-2">
                <UserPlus className="h-4 w-4" /> Add Employee
              </Button>
            } />
            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Employee</DialogTitle>
                <DialogDescription>
                  Create an account and assign roles and departments.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
                  <FormField
                    control={form.control}
                    name="full_name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name *</FormLabel>
                        <FormControl>
                          <Input placeholder="John Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Address *</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="john@company.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Initial Password *</FormLabel>
                        <FormControl>
                          <Input type="password" placeholder="••••••••" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Access Role *</FormLabel>
                        <Select onValueChange={(val: any) => field.onChange(val)} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a role" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="employee">Employee</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="department"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Department</FormLabel>
                          <FormControl>
                            <Input placeholder="Engineering" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="designation"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Designation</FormLabel>
                          <FormControl>
                            <Input placeholder="Developer" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input placeholder="+91 98765 43210" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="date_of_birth"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Date of Birth</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="date_of_join"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Date of Join</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={createEmployeeMutation.isPending}>
                    {createEmployeeMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create Employee
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Filter Bar */}
      <Card className="border border-border bg-card shadow-sm">
        <CardContent className="p-4 flex flex-col md:flex-row gap-4 items-center">
          <div className="relative w-full md:flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or email..."
              value={filters.search}
              onChange={handleSearchChange}
              className="pl-9 w-full bg-background border border-border"
            />
          </div>
          <div className="flex flex-wrap md:flex-nowrap gap-2 w-full md:w-auto">
            <Select onValueChange={(val: any) => handleDepartmentChange(val)} defaultValue="all">
              <SelectTrigger className="w-[150px] bg-background border border-border">
                <SelectValue placeholder="Department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                <SelectItem value="Engineering">Engineering</SelectItem>
                <SelectItem value="Management">Management</SelectItem>
                <SelectItem value="Marketing">Marketing</SelectItem>
                <SelectItem value="HR">HR</SelectItem>
              </SelectContent>
            </Select>

            <Select onValueChange={(val: any) => handleRoleChange(val)} defaultValue="all">
              <SelectTrigger className="w-[130px] bg-background border border-border">
                <SelectValue placeholder="Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="employee">Employee</SelectItem>
              </SelectContent>
            </Select>

            <Select onValueChange={(val: any) => handleStatusChange(val)} defaultValue="active">
              <SelectTrigger className="w-[130px] bg-background border border-border">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Directory Grid/Table */}
      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="border border-border rounded-xl bg-card overflow-hidden shadow-sm">
          {/* Desktop Table View */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Designation</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {employeesData?.data.map((emp: any) => {
                  const initials = emp.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase();
                  return (
                    <TableRow key={emp.id} className="hover:bg-muted/30 cursor-pointer" onClick={() => navigate(`/employees/${emp.id}`)}>
                      <TableCell className="font-medium flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarImage src={emp.avatar_url ?? undefined} />
                          <AvatarFallback className="bg-primary/10 text-primary font-semibold">{initials}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold text-sm text-foreground">{emp.full_name}</p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <Mail className="h-3 w-3" /> {emp.email}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{emp.department || '—'}</TableCell>
                      <TableCell className="text-sm">{emp.designation || '—'}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={emp.role === 'admin' ? 'border-primary/30 bg-primary/5 text-primary' : 'border-border'}>
                          {emp.role === 'admin' ? 'Admin' : 'Employee'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={emp.is_active ? 'border-green-500/30 bg-green-500/5 text-green-500' : 'border-red-500/30 bg-red-500/5 text-red-500'}>
                          {emp.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end items-center gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted" onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/employees/${emp.id}`);
                          }} title="View Profile">
                            <Eye className="h-4 w-4 text-muted-foreground" />
                          </Button>
                          {isAdmin && (
                            <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted" onClick={(e) => {
                              e.stopPropagation();
                              setEditingEmployee(emp);
                            }} title="Edit Profile">
                              <Edit2 className="h-4 w-4 text-primary" />
                            </Button>
                          )}
                          {isAdmin && emp.id !== currentUserProfile?.id && emp.is_active && (
                            <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted hover:text-destructive" onClick={(e) => {
                              e.stopPropagation();
                              setDeactivatingEmployee(emp);
                            }} title="Deactivate">
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          )}
                          {isAdmin && emp.id !== currentUserProfile?.id && !emp.is_active && (
                            <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted hover:text-green-600" onClick={(e) => {
                              e.stopPropagation();
                              handleReactivate(emp);
                            }} title="Reactivate" disabled={updateEmployeeMutation.isPending}>
                              <Check className="h-4 w-4 text-green-500" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {employeesData?.data.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10 text-muted-foreground text-sm">
                      No employees found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card List View */}
          <div className="grid gap-4 p-4 md:hidden">
            {employeesData?.data.map((emp: any) => {
              const initials = emp.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase();
              return (
                <Card key={emp.id} className="border border-border bg-card shadow-none hover:bg-muted/10" onClick={() => navigate(`/employees/${emp.id}`)}>
                  <CardContent className="p-4 flex gap-4">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={emp.avatar_url ?? undefined} />
                      <AvatarFallback className="bg-primary/10 text-primary font-semibold text-lg">{initials}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-sm text-foreground">{emp.full_name}</h4>
                        <Badge variant="outline" className={emp.role === 'admin' ? 'border-primary/30 bg-primary/5 text-primary text-[10px]' : 'border-border text-[10px]'}>
                          {emp.role}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{emp.designation} | {emp.department}</p>
                      <p className="text-[10px] text-muted-foreground/60 flex items-center gap-1 pt-1">
                        <Mail className="h-3 w-3" /> {emp.email}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
            {employeesData?.data.length === 0 && (
              <div className="text-center py-10 text-muted-foreground text-sm">
                No employees found.
              </div>
            )}
          </div>
        </div>
      )}

      {editingEmployee && (
        <Dialog open={!!editingEmployee} onOpenChange={(open: boolean) => !open && setEditingEmployee(null)}>
          <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Profile Record</DialogTitle>
              <DialogDescription>Modify employee profile details.</DialogDescription>
            </DialogHeader>
            <Form {...updateForm}>
              <form onSubmit={updateForm.handleSubmit(onEditSubmit)} className="space-y-4 py-2">
                <FormField
                  control={updateForm.control}
                  name="full_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name *</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {isAdmin && (
                  <FormField
                    control={updateForm.control}
                    name="role"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Access Role *</FormLabel>
                        <Select onValueChange={(val: any) => field.onChange(val)} defaultValue={field.value || 'employee'}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a role" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="employee">Employee</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={updateForm.control}
                    name="department"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Department</FormLabel>
                        <FormControl>
                          <Input disabled={!isAdmin} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={updateForm.control}
                    name="designation"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Designation</FormLabel>
                        <FormControl>
                          <Input disabled={!isAdmin} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={updateForm.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input placeholder="+91 98765 43210" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={updateForm.control}
                    name="date_of_birth"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Date of Birth</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={updateForm.control}
                    name="date_of_join"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Date of Join</FormLabel>
                        <FormControl>
                          <Input type="date" disabled={!isAdmin} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={updateEmployeeMutation.isPending}>
                  {updateEmployeeMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Changes
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      )}

      {deactivatingEmployee && (
        <Dialog open={!!deactivatingEmployee} onOpenChange={(open: boolean) => !open && setDeactivatingEmployee(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Deactivate Employee</DialogTitle>
              <DialogDescription>
                Are you sure you want to deactivate {deactivatingEmployee.full_name}? They will no longer be able to log in or request leaves.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="mt-4">
              <Button variant="outline" onClick={() => setDeactivatingEmployee(null)}>Cancel</Button>
              <Button variant="destructive" onClick={handleDeactivate} disabled={deleteEmployeeMutation.isPending}>
                {deleteEmployeeMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Confirm Deactivation
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
