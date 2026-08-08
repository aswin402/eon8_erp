import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '@/providers/AuthProvider';
import { useEmployee, useUpdateEmployee, useDeleteEmployee, useHardDeleteEmployee } from '@/hooks/useEmployees';
import { updateEmployeeSchema, type UpdateEmployeeValues } from '@/validators/employee';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Loader2,
  ArrowLeft,
  Mail,
  Phone,
  Calendar,
  Building,
  UserCheck,
  Edit2,
  Trash2,
  Clock,
  Laptop,
  Check
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile: currentUserProfile, isAdmin } = useAuth();

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [leaveHistory, setLeaveHistory] = useState<any[]>([]);
  const [wfhHistory, setWfhHistory] = useState<any[]>([]);

  const { data: employee, isLoading, refetch } = useEmployee(id || '');
  const updateEmployeeMutation = useUpdateEmployee();
  const deleteEmployeeMutation = useDeleteEmployee();
  const hardDeleteEmployeeMutation = useHardDeleteEmployee();

  // Edit Form Hook
  const form = useForm<UpdateEmployeeValues>({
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

  // Load history
  useEffect(() => {
    async function loadHistory() {
      if (!id) return;
      const { data: leaves } = await supabase.from('leave_requests').select('*').eq('user_id', id).order('start_date', { ascending: false });
      const { data: wfhs } = await supabase.from('wfh_requests').select('*').eq('user_id', id).order('date', { ascending: false });
      setLeaveHistory(leaves || []);
      setWfhHistory(wfhs || []);
    }

    if (employee) {
      form.reset({
        full_name: employee.full_name,
        role: employee.role,
        department: employee.department || '',
        designation: employee.designation || '',
        phone: employee.phone || '',
        date_of_birth: employee.date_of_birth || '',
        date_of_join: employee.date_of_join || '',
        is_active: employee.is_active,
      });
      loadHistory();
    }
  }, [employee, id, form]);

  const onEditSubmit = async (values: UpdateEmployeeValues) => {
    if (!id) return;
    try {
      await updateEmployeeMutation.mutateAsync({ id, values });
      setIsEditDialogOpen(false);
      refetch();
    } catch (err: any) {
      // Handled by hook
    }
  };

  const handleDeactivate = async () => {
    if (!id) return;
    try {
      await deleteEmployeeMutation.mutateAsync(id);
      setIsDeactivateOpen(false);
      refetch();
    } catch (err: any) {
      // Handled by hook
    }
  };

  const handleReactivate = async () => {
    if (!id || !employee) return;
    try {
      await updateEmployeeMutation.mutateAsync({
        id,
        values: {
          full_name: employee.full_name,
          is_active: true,
        },
      });
      refetch();
    } catch (err: any) {
      // Handled by hook
    }
  };

  const handleHardDelete = async () => {
    if (!id) return;
    try {
      await hardDeleteEmployeeMutation.mutateAsync(id);
      setIsDeleteOpen(false);
      navigate('/employees');
    } catch (err: any) {
      // Handled by hook
    }
  };

  const isSelf = currentUserProfile?.id === id;
  const canEdit = isAdmin || isSelf;

  if (isLoading) {
    return (
      <div className="flex h-screen justify-center items-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="text-center py-16 space-y-4">
        <p className="text-lg font-medium text-foreground">Employee record not found</p>
        <Button onClick={() => navigate('/employees')}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Directory
        </Button>
      </div>
    );
  }

  const initials = employee.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase();

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button variant="ghost" className="hover:bg-muted" onClick={() => navigate('/employees')}>
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Directory
      </Button>

      {/* Main card */}
      <Card className="border border-border bg-card shadow-sm overflow-hidden">
        <CardContent className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
            <div className="flex items-center gap-6">
              <Avatar className="h-20 w-20 border border-border shadow-sm">
                <AvatarImage src={employee.avatar_url ?? undefined} />
                <AvatarFallback className="bg-primary/10 text-primary font-bold text-3xl">{initials}</AvatarFallback>
              </Avatar>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-2xl font-extrabold tracking-tight text-foreground">{employee.full_name}</h1>
                  <Badge variant="outline" className={employee.role === 'admin' ? 'border-primary/30 bg-primary/5 text-primary' : 'border-border'}>
                    {employee.role}
                  </Badge>
                  <Badge variant="outline" className={employee.is_active ? 'border-green-500/30 bg-green-500/5 text-green-500' : 'border-red-500/30 bg-red-500/5 text-red-500'}>
                    {employee.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{employee.designation || 'No Designation'} | {employee.department || 'No Department'}</p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1 flex-wrap">
                  <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" /> {employee.email}</span>
                  {employee.phone && <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" /> {employee.phone}</span>}
                </div>
              </div>
            </div>

            {/* Actions */}
            {canEdit && (
              <div className="flex gap-2 w-full md:w-auto">
                <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                  <DialogTrigger render={
                    <Button variant="outline" className="flex items-center gap-2 h-10 border border-border bg-background flex-1 md:flex-initial">
                      <Edit2 className="h-4 w-4" /> Edit Profile
                    </Button>
                  } />
                  <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Edit Profile Record</DialogTitle>
                      <DialogDescription>Modify employee profile details.</DialogDescription>
                    </DialogHeader>
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(onEditSubmit)} className="space-y-4 py-2">
                        <FormField
                          control={form.control}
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
                            control={form.control}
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
                            control={form.control}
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
                            control={form.control}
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

                {isAdmin && !isSelf && employee.is_active && (
                  <Dialog open={isDeactivateOpen} onOpenChange={setIsDeactivateOpen}>
                    <DialogTrigger render={
                      <Button variant="destructive" className="flex items-center gap-2 h-10 border-none flex-1 md:flex-initial">
                        <Trash2 className="h-4 w-4" /> Deactivate
                      </Button>
                    } />
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Deactivate Employee</DialogTitle>
                        <DialogDescription>
                          Are you sure you want to deactivate {employee.full_name}? They will no longer be able to log in or request leaves.
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter className="mt-4">
                        <Button variant="outline" onClick={() => setIsDeactivateOpen(false)}>Cancel</Button>
                        <Button variant="destructive" onClick={handleDeactivate} disabled={deleteEmployeeMutation.isPending}>
                          {deleteEmployeeMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                          Confirm Deactivation
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                )}

                {isAdmin && !isSelf && !employee.is_active && (
                  <Button variant="outline" className="flex items-center gap-2 h-10 border border-green-500 bg-green-500/5 text-green-500 hover:bg-green-500/10 flex-1 md:flex-initial" onClick={handleReactivate} disabled={updateEmployeeMutation.isPending}>
                    {updateEmployeeMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Reactivate
                  </Button>
                )}

                {isAdmin && !isSelf && (
                  <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                    <DialogTrigger render={
                      <Button variant="destructive" className="flex items-center gap-2 h-10 border-none flex-1 md:flex-initial bg-red-600 text-white hover:bg-red-700">
                        <Trash2 className="h-4 w-4" /> Delete Permanently
                      </Button>
                    } />
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Delete Employee Permanently</DialogTitle>
                        <DialogDescription>
                          Are you sure you want to permanently delete {employee.full_name}? This action is irreversible and will remove all their records from the system.
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter className="mt-4">
                        <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>Cancel</Button>
                        <Button variant="destructive" onClick={handleHardDelete} disabled={hardDeleteEmployeeMutation.isPending}>
                          {hardDeleteEmployeeMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                          Confirm Deletion
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3 max-w-[400px] bg-muted">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="leave">Leaves</TabsTrigger>
          <TabsTrigger value="wfh">WFH</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-4 space-y-4">
          <Card className="border border-border bg-card">
            <CardHeader>
              <CardTitle>Profile Details</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Date of Joining</span>
                <p className="text-sm font-semibold flex items-center gap-2 text-foreground">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  {employee.date_of_join ? new Date(employee.date_of_join).toLocaleDateString() : '—'}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Date of Birth</span>
                <p className="text-sm font-semibold flex items-center gap-2 text-foreground">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  {employee.date_of_birth ? new Date(employee.date_of_birth).toLocaleDateString() : '—'}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Department</span>
                <p className="text-sm font-semibold flex items-center gap-2 text-foreground">
                  <Building className="h-4 w-4 text-muted-foreground" />
                  {employee.department || '—'}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Designation</span>
                <p className="text-sm font-semibold flex items-center gap-2 text-foreground">
                  <UserCheck className="h-4 w-4 text-muted-foreground" />
                  {employee.designation || '—'}
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="leave" className="mt-4">
          <Card className="border border-border bg-card">
            <CardHeader>
              <CardTitle>Leave History</CardTitle>
              <CardDescription>Leaves requested by {employee.full_name}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {leaveHistory.map((leave: any) => (
                <div key={leave.id} className="p-4 border border-border rounded-xl flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-foreground capitalize">{leave.leave_type} Leave</p>
                    <p className="text-xs text-muted-foreground">
                      {leave.start_date} to {leave.end_date} | {leave.days_count} days
                    </p>
                    <p className="text-xs text-muted-foreground/80 mt-1 italic">Reason: {leave.reason}</p>
                  </div>
                  <Badge variant="outline" className={
                    leave.status === 'approved' ? 'border-green-500/30 bg-green-500/5 text-green-500' :
                    leave.status === 'pending' ? 'border-amber-500/30 bg-amber-500/5 text-amber-500' :
                    'border-red-500/30 bg-red-500/5 text-red-500'
                  }>
                    {leave.status}
                  </Badge>
                </div>
              ))}
              {leaveHistory.length === 0 && (
                <div className="text-center py-8 text-muted-foreground text-sm flex flex-col items-center gap-2">
                  <Clock className="h-8 w-8 text-muted-foreground/40" />
                  <p>No leaves requested yet.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="wfh" className="mt-4">
          <Card className="border border-border bg-card">
            <CardHeader>
              <CardTitle>WFH History</CardTitle>
              <CardDescription>Work from home logs for {employee.full_name}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {wfhHistory.map((wfh: any) => (
                <div key={wfh.id} className="p-4 border border-border rounded-xl flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-foreground">Date: {wfh.date}</p>
                    <p className="text-xs text-muted-foreground/80 italic mt-0.5">Reason: {wfh.reason}</p>
                  </div>
                  <Badge variant="outline" className={
                    wfh.status === 'approved' ? 'border-green-500/30 bg-green-500/5 text-green-500' :
                    wfh.status === 'pending' ? 'border-amber-500/30 bg-amber-500/5 text-amber-500' :
                    'border-red-500/30 bg-red-500/5 text-red-500'
                  }>
                    {wfh.status}
                  </Badge>
                </div>
              ))}
              {wfhHistory.length === 0 && (
                <div className="text-center py-8 text-muted-foreground text-sm flex flex-col items-center gap-2">
                  <Laptop className="h-8 w-8 text-muted-foreground/40" />
                  <p>No WFH requests logged yet.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
