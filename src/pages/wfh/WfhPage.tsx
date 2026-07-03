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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Laptop, Check, X, Calendar } from 'lucide-react';
import { toast } from 'sonner';

const wfhRequestSchema = z.object({
  date: z.string().min(1, 'Date is required'),
  reason: z.string().min(5, 'Reason must be at least 5 characters'),
});

type WfhRequestFormValues = z.infer<typeof wfhRequestSchema>;

export default function WfhPage() {
  const { user, isAdmin } = useAuth();
  const [requests, setRequests] = useState<any[]>([]);
  const [allPendingRequests, setAllPendingRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [actionRemarks, setActionRemarks] = useState('');
  const [processingId, setProcessingId] = useState<string | null>(null);

  const form = useForm<WfhRequestFormValues>({
    resolver: zodResolver(wfhRequestSchema),
    defaultValues: {
      date: '',
      reason: '',
    },
  });

  const loadWfhData = async () => {
    if (!user) return;
    try {
      setLoading(true);

      // Fetch personal requests
      const { data: personal } = await supabase
        .from('wfh_requests')
        .select('*, profiles(full_name)')
        .eq('user_id', user.id)
        .order('date', { ascending: false });
      setRequests(personal || []);

      // Fetch all pending requests if admin
      if (isAdmin) {
        const { data: pending } = await supabase
          .from('wfh_requests')
          .select('*, profiles(full_name)')
          .eq('status', 'pending')
          .order('date', { ascending: true });
        setAllPendingRequests(pending || []);
      }
    } catch (err: any) {
      toast.error('Failed to load WFH logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWfhData();
  }, [user, isAdmin]);

  const onSubmit = async (values: WfhRequestFormValues) => {
    try {
      const { error } = await supabase.from('wfh_requests').insert({
        user_id: user?.id,
        date: values.date,
        reason: values.reason,
        status: 'pending',
      });

      if (error) throw error;
      toast.success('WFH request submitted successfully');
      setIsDialogOpen(false);
      form.reset();
      loadWfhData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit WFH request');
    }
  };

  const handleAdminAction = async (id: string, status: 'approved' | 'rejected') => {
    try {
      setProcessingId(id);
      const { error } = await supabase
        .from('wfh_requests')
        .update({
          status,
          approved_by: user?.id,
          admin_remarks: actionRemarks || null,
        })
        .eq('id', id);

      if (error) throw error;
      toast.success(`WFH request ${status}`);
      setActionRemarks('');
      loadWfhData();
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
          <h1 className="text-3xl font-extrabold tracking-tight">Work From Home (WFH)</h1>
          <p className="text-muted-foreground text-sm mt-1">Submit single-day WFH requests and track approval status.</p>
        </div>
        {!isAdmin && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger render={
              <Button className="flex items-center gap-2">
                <Laptop className="h-4 w-4" /> Request WFH
              </Button>
            } />
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Request Work From Home</DialogTitle>
                <DialogDescription>
                  Specify the date and reason for working remotely.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
                  <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>WFH Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="reason"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Reason for WFH *</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Explain reason for remote work..." {...field} />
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

      {/* Tabs */}
      <Tabs defaultValue={isAdmin ? 'approvals' : 'history'} className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-[400px] bg-muted">
          {isAdmin && <TabsTrigger value="approvals">Team Requests</TabsTrigger>}
          <TabsTrigger value="history">{isAdmin ? 'My History' : 'Request History'}</TabsTrigger>
        </TabsList>

        {/* Team Requests (Admin only) */}
        {isAdmin && (
          <TabsContent value="approvals" className="mt-4 space-y-4">
            <Card className="border border-border bg-card shadow-sm">
              <CardHeader>
                <CardTitle>WFH Approvals Queue</CardTitle>
                <CardDescription>Review pending WFH submissions from the team.</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Date</TableHead>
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
                        <TableCell className="text-sm">{req.date}</TableCell>
                        <TableCell className="text-xs text-muted-foreground max-w-[250px] truncate" title={req.reason}>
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
                              className="h-8 w-8 p-0 border border-green-200 bg-green-55 text-green-600 hover:bg-green-100"
                              onClick={() => handleAdminAction(req.id, 'approved')}
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 w-8 p-0 border border-red-200 bg-red-55 text-red-600 hover:bg-red-100"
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
                        <TableCell colSpan={5} className="text-center py-10 text-muted-foreground text-sm">
                          <Check className="h-8 w-8 text-green-500 bg-green-50 p-1.5 rounded-full mx-auto mb-2" />
                          No pending WFH requests!
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {/* History Log */}
        <TabsContent value="history" className="mt-4">
          <Card className="border border-border bg-card shadow-sm">
            <CardHeader>
              <CardTitle>WFH Logs</CardTitle>
              <CardDescription>Status history for WFH requests.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>WFH Date</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Remarks</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.map((req: any) => (
                    <TableRow key={req.id}>
                      <TableCell className="font-semibold text-sm text-foreground flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-primary" /> {req.date}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground max-w-[300px] truncate" title={req.reason}>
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
                      <TableCell colSpan={4} className="text-center py-10 text-muted-foreground text-sm">
                        No WFH requests found.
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
