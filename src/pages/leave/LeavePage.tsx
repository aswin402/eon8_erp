import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/providers/AuthProvider';
import { supabase } from '@/lib/supabase';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, CalendarRange, Clock, Check, X } from 'lucide-react';
import { toast } from 'sonner';

const leaveRequestSchema = z.object({
  leave_type: z.enum(['casual', 'sick', 'earned']),
  start_date: z.string().min(1, 'Start date is required'),
  end_date: z.string().min(1, 'End date is required'),
  reason: z.string().min(5, 'Reason must be at least 5 characters'),
});

type LeaveRequestFormValues = z.infer<typeof leaveRequestSchema>;

export default function LeavePage() {
  const { user, isAdmin } = useAuth();
  const [balances, setBalances] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [allPendingRequests, setAllPendingRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [actionRemarks, setActionRemarks] = useState('');
  const [processingId, setProcessingId] = useState<string | null>(null);

  const form = useForm<LeaveRequestFormValues>({
    resolver: zodResolver(leaveRequestSchema),
    defaultValues: {
      leave_type: 'casual',
      start_date: '',
      end_date: '',
      reason: '',
    },
  });

  const loadLeaveData = async () => {
    if (!user) return;
    try {
      setLoading(true);

      // Load balances
      const { data: balanceData } = await supabase
        .from('leave_balances')
        .select('*')
        .eq('user_id', user.id);
      setBalances(balanceData || []);

      // Load personal requests
      const { data: requestData } = await supabase
        .from('leave_requests')
        .select('*, profiles(full_name)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      setRequests(requestData || []);

      // Load all pending requests if admin
      if (isAdmin) {
        const { data: allPending } = await supabase
          .from('leave_requests')
          .select('*, profiles(full_name)')
          .eq('status', 'pending')
          .order('created_at', { ascending: true });
        setAllPendingRequests(allPending || []);
      }
    } catch (err: any) {
      toast.error('Failed to load leave data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaveData();
  }, [user, isAdmin]);

  const onSubmit = async (values: LeaveRequestFormValues) => {
    try {
      const start = new Date(values.start_date);
      const end = new Date(values.end_date);

      if (end < start) {
        toast.error('End date cannot be before start date');
        return;
      }

      // Calculate days count
      const timeDiff = Math.abs(end.getTime() - start.getTime());
      const daysCount = Math.ceil(timeDiff / (1000 * 60 * 60 * 24)) + 1;

      // Check balance availability
      const currentYear = start.getFullYear();
      const balance = balances.find(
        (b) => b.leave_type === values.leave_type && b.year === currentYear
      );

      if (balance && balance.remaining < daysCount) {
        toast.error(
          `Insufficient leave balance. Remaining: ${balance.remaining} days, Requested: ${daysCount} days`
        );
        return;
      }

      const { error } = await supabase.from('leave_requests').insert({
        user_id: user?.id,
        leave_type: values.leave_type,
        start_date: values.start_date,
        end_date: values.end_date,
        days_count: daysCount,
        reason: values.reason,
        status: 'pending',
      });

      if (error) throw error;
      toast.success('Leave requested successfully');
      setIsDialogOpen(false);
      form.reset();
      loadLeaveData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit request');
    }
  };

  const handleAdminAction = async (id: string, status: 'approved' | 'rejected') => {
    try {
      setProcessingId(id);
      const { error } = await supabase
        .from('leave_requests')
        .update({
          status,
          approved_by: user?.id,
          admin_remarks: actionRemarks || null,
        })
        .eq('id', id);

      if (error) throw error;
      toast.success(`Leave request ${status}`);
      setActionRemarks('');
      loadLeaveData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to process request');
    } finally {
      setProcessingId(null);
    }
  };

  if (loading && requests.length === 0) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Leave Management</h1>
          <p className="text-muted-foreground text-sm mt-1">Track leave balances, submit requests, and manage approvals.</p>
        </div>
        {!isAdmin && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger render={
              <Button className="flex items-center gap-2">
                <CalendarRange className="h-4 w-4" /> Request Leave
              </Button>
            } />
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Request Time Off</DialogTitle>
                <DialogDescription>
                  Select date range and reason for leave.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
                  <FormField
                    control={form.control}
                    name="leave_type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Leave Type</FormLabel>
                        <Select onValueChange={(val: any) => field.onChange(val)} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="casual">Casual Leave</SelectItem>
                            <SelectItem value="sick">Sick Leave</SelectItem>
                            <SelectItem value="earned">Earned Leave</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="start_date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Start Date</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="end_date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>End Date</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="reason"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Reason for Leave *</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Explain reason for your time off request..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full">
                    Submit Request
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Balances Section */}
      {!isAdmin && (
        <div className="grid gap-4 sm:grid-cols-3">
          {balances.map((bal: any) => (
            <Card key={bal.id} className="border border-border bg-card">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider capitalize">
                    {bal.leave_type} Balance
                  </p>
                  <p className="text-3xl font-extrabold tracking-tight text-foreground mt-1">{bal.remaining}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    Used: {bal.used} / {bal.total} days
                  </p>
                </div>
                <div className="p-3 bg-primary/10 text-primary rounded-2xl">
                  <Clock className="h-6 w-6" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Tabs list (My Requests vs Team Approvals) */}
      <Tabs defaultValue={isAdmin ? 'approvals' : 'history'} className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-[400px] bg-muted">
          {isAdmin && <TabsTrigger value="approvals">Team Requests</TabsTrigger>}
          <TabsTrigger value="history">{isAdmin ? 'My History' : 'Request History'}</TabsTrigger>
        </TabsList>

        {/* Approvals tab (Admin only) */}
        {isAdmin && (
          <TabsContent value="approvals" className="mt-4 space-y-4">
            <Card className="border border-border bg-card shadow-sm">
              <CardHeader>
                <CardTitle>Pending Leave Approvals</CardTitle>
                <CardDescription>Review employee leave requests.</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Dates</TableHead>
                      <TableHead>Days</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead className="w-[200px]">Remarks</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allPendingRequests.map((req: any) => (
                      <TableRow key={req.id}>
                        <TableCell className="font-semibold text-foreground">
                          {req.profiles?.full_name}
                        </TableCell>
                        <TableCell className="capitalize text-sm">{req.leave_type}</TableCell>
                        <TableCell className="text-sm">
                          {req.start_date} to {req.end_date}
                        </TableCell>
                        <TableCell className="text-sm font-semibold">{req.days_count}</TableCell>
                        <TableCell className="text-xs max-w-[200px] truncate text-muted-foreground" title={req.reason}>
                          {req.reason}
                        </TableCell>
                        <TableCell>
                          <Input
                            placeholder="Add remarks..."
                            className="h-8 text-xs border border-border"
                            value={processingId === req.id ? actionRemarks : undefined}
                            onChange={(e) => {
                              setProcessingId(req.id);
                              setActionRemarks(e.target.value);
                            }}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1.5">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 w-8 p-0 border border-green-200 bg-green-50 text-green-600 hover:bg-green-100"
                              onClick={() => handleAdminAction(req.id, 'approved')}
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 w-8 p-0 border border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                              onClick={() => handleAdminAction(req.id, 'rejected')}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                    {allPendingRequests.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-10 text-muted-foreground text-sm">
                          <Check className="h-8 w-8 text-green-500 bg-green-50 p-1.5 rounded-full mx-auto mb-2" />
                          No pending leave requests!
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {/* History tab */}
        <TabsContent value="history" className="mt-4">
          <Card className="border border-border bg-card shadow-sm">
            <CardHeader>
              <CardTitle>Leave History Log</CardTitle>
              <CardDescription>Historical log of leave requests and states.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Leave Type</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>End Date</TableHead>
                    <TableHead>Days</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Admin Remarks</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.map((req: any) => (
                    <TableRow key={req.id}>
                      <TableCell className="font-semibold text-sm text-foreground capitalize">
                        {req.leave_type} Leave
                      </TableCell>
                      <TableCell className="text-sm">{req.start_date}</TableCell>
                      <TableCell className="text-sm">{req.end_date}</TableCell>
                      <TableCell className="text-sm font-semibold">{req.days_count}</TableCell>
                      <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate" title={req.reason}>
                        {req.reason}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={
                          req.status === 'approved' ? 'border-green-500/30 bg-green-500/5 text-green-500' :
                          req.status === 'pending' ? 'border-amber-500/30 bg-amber-500/5 text-amber-500' :
                          'border-red-500/30 bg-red-500/5 text-red-500'
                        }>
                          {req.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{req.admin_remarks || '—'}</TableCell>
                    </TableRow>
                  ))}
                  {requests.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-10 text-muted-foreground text-sm">
                        No leave history found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
