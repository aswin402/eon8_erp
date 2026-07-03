import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/providers/AuthProvider';
import { supabase } from '@/lib/supabase';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { Badge } from '@/components/ui/badge';
import { CalendarDays, Plus, Trash2, Loader2, CalendarOff } from 'lucide-react';
import { toast } from 'sonner';

const holidaySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  date: z.string().min(1, 'Date is required'),
  type: z.string().min(1, 'Type is required'),
  description: z.string().optional(),
});

type HolidayFormValues = z.infer<typeof holidaySchema>;

export default function HolidaysPage() {
  const { isAdmin, user } = useAuth();
  const [holidays, setHolidays] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<HolidayFormValues>({
    resolver: zodResolver(holidaySchema),
    defaultValues: {
      name: '',
      date: '',
      type: 'public',
      description: '',
    },
  });

  const loadHolidays = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('holidays')
        .select('*')
        .eq('is_active', true)
        .order('date', { ascending: true });
      if (error) throw error;
      setHolidays(data || []);
    } catch (err: any) {
      toast.error('Failed to load holidays');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHolidays();
  }, []);

  const onSubmit = async (values: HolidayFormValues) => {
    try {
      const { error } = await supabase.from('holidays').insert({
        name: values.name,
        date: values.date,
        type: values.type,
        description: values.description || null,
        created_by: user?.id,
      });

      if (error) throw error;
      toast.success('Holiday added successfully');
      setIsDialogOpen(false);
      form.reset();
      loadHolidays();
    } catch (err: any) {
      toast.error(err.message || 'Failed to add holiday');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('holidays')
        .update({ is_active: false })
        .eq('id', id);
      if (error) throw error;
      toast.success('Holiday removed');
      loadHolidays();
    } catch (err: any) {
      toast.error(err.message || 'Failed to remove holiday');
    }
  };

  if (loading && holidays.length === 0) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Holidays</h1>
          <p className="text-muted-foreground text-sm mt-1">Calendar of company holidays and office closures.</p>
        </div>
        {isAdmin && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger render={
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" /> Add Holiday
              </Button>
            } />
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add Company Holiday</DialogTitle>
                <DialogDescription>
                  Create a new holiday entry for the calendar.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Holiday Name *</FormLabel>
                        <FormControl>
                          <Input placeholder="Christmas Day" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Date *</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Holiday Type *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="public">Public / National</SelectItem>
                            <SelectItem value="restricted">Restricted / Optional</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Input placeholder="Office will remain closed" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full">
                    Add Holiday
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Holidays List Card */}
      <Card className="border border-border bg-card shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Holiday</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Description</TableHead>
                {isAdmin && <TableHead className="text-right">Action</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {holidays.map((h) => (
                <TableRow key={h.id}>
                  <TableCell className="font-semibold text-sm flex items-center gap-2 text-foreground">
                    <CalendarDays className="h-4 w-4 text-primary" /> {h.name}
                  </TableCell>
                  <TableCell className="text-sm">
                    {new Date(h.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={h.type === 'public' ? 'border-red-500/30 bg-red-500/5 text-red-500' : 'border-border'}>
                      {h.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{h.description || '—'}</TableCell>
                  {isAdmin && (
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="hover:bg-muted text-muted-foreground hover:text-destructive" onClick={() => handleDelete(h.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
              {holidays.length === 0 && (
                <TableRow>
                  <TableCell colSpan={isAdmin ? 5 : 4} className="text-center py-10 text-muted-foreground text-sm">
                    <CalendarOff className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                    No active holidays found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
