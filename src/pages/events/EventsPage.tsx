import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/providers/AuthProvider';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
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
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Plus, PartyPopper, Calendar, MapPin, Clock } from 'lucide-react';
import { toast } from 'sonner';

const eventSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters'),
  description: z.string().optional(),
  event_type: z.enum(['meeting', 'training', 'celebration', 'team_outing', 'company_wide', 'other']),
  start_date: z.string().min(1, 'Start date and time is required'),
  end_date: z.string().min(1, 'End date and time is required'),
  location: z.string().optional(),
  is_all_day: z.boolean(),
});

type EventFormValues = z.infer<typeof eventSchema>;

export default function EventsPage() {
  const { isAdmin, user } = useAuth();
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: '',
      description: '',
      event_type: 'meeting',
      start_date: '',
      end_date: '',
      location: '',
      is_all_day: false,
    },
  });

  const loadEvents = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .order('start_date', { ascending: true });
      if (error) throw error;
      setEvents(data || []);
    } catch (err: any) {
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const onSubmit = async (values: EventFormValues) => {
    try {
      const start = new Date(values.start_date);
      const end = new Date(values.end_date);

      if (end < start) {
        toast.error('End date cannot be before start date');
        return;
      }

      const { error } = await supabase.from('events').insert({
        title: values.title,
        description: values.description || null,
        event_type: values.event_type,
        start_date: new Date(values.start_date).toISOString(),
        end_date: new Date(values.end_date).toISOString(),
        location: values.location || null,
        is_all_day: values.is_all_day,
        created_by: user?.id,
      });

      if (error) throw error;
      toast.success('Event created successfully');
      setIsDialogOpen(false);
      form.reset();
      loadEvents();
    } catch (err: any) {
      toast.error(err.message || 'Failed to create event');
    }
  };

  if (loading && events.length === 0) {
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
          <h1 className="text-3xl font-extrabold tracking-tight">Events</h1>
          <p className="text-muted-foreground text-sm mt-1">Company meetings, workshops, team building activities, and milestones.</p>
        </div>
        {isAdmin && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger render={
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" /> Create Event
              </Button>
            } />
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Create New Event</DialogTitle>
                <DialogDescription>
                  Set up a company event, seminar, or outing.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit as any)} className="space-y-4 py-2">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Event Title *</FormLabel>
                        <FormControl>
                          <Input placeholder="Team Lunch" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="event_type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Event Type</FormLabel>
                        <Select onValueChange={(val: any) => field.onChange(val)} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="meeting">Meeting</SelectItem>
                            <SelectItem value="training">Training / Workshop</SelectItem>
                            <SelectItem value="celebration">Celebration</SelectItem>
                            <SelectItem value="team_outing">Team Outing</SelectItem>
                            <SelectItem value="company_wide">Company Wide</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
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
                          <FormLabel>Starts *</FormLabel>
                          <FormControl>
                            <Input type="datetime-local" {...field} />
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
                          <FormLabel>Ends *</FormLabel>
                          <FormControl>
                            <Input type="datetime-local" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="flex items-center space-x-2 pt-2">
                    <FormField
                      control={form.control}
                      name="is_all_day"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>All Day Event</FormLabel>
                          </div>
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Location</FormLabel>
                        <FormControl>
                          <Input placeholder="Zoom, Engineering Hub, etc." {...field} />
                        </FormControl>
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
                          <Textarea placeholder="Event details..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full">
                    Create Event
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Events List Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((evt) => {
          const startDate = new Date(evt.start_date);
          const endDate = new Date(evt.end_date);
          const isSameDay = startDate.toDateString() === endDate.toDateString();

          return (
            <Card key={evt.id} className="border border-border bg-card shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col">
              <CardHeader className="pb-3 bg-muted/10">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="outline" className="capitalize border-primary/20 bg-primary/5 text-primary px-2 py-0.5 text-[10px]">
                    {evt.event_type.replace('_', ' ')}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground font-semibold flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {startDate.toLocaleDateString()}
                  </span>
                </div>
                <CardTitle className="text-lg font-bold text-foreground mt-2 line-clamp-1">{evt.title}</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 flex-1 flex flex-col justify-between gap-4">
                <p className="text-xs text-muted-foreground line-clamp-3">{evt.description || 'No description provided.'}</p>
                <div className="space-y-2 border-t pt-3 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {evt.location || 'Online / Remote'}</span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    {evt.is_all_day
                      ? 'All Day'
                      : isSameDay
                      ? `${startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                      : `${startDate.toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })} - ${endDate.toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}`
                    }
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {events.length === 0 && (
          <Card className="col-span-full border border-dashed border-border bg-card p-10 flex flex-col items-center justify-center text-center">
            <PartyPopper className="h-10 w-10 text-muted-foreground/40 mb-3" />
            <h3 className="font-semibold text-lg">No Events Scheduled</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-xs">There are no upcoming company events scheduled yet.</p>
          </Card>
        )}
      </div>
    </div>
  );
}
