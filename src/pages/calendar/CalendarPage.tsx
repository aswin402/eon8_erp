import { useEffect, useState } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import type { Event as RBCEvent } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { enUS } from 'date-fns/locale/en-US';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/lib/supabase';
import { Loader2, Info } from 'lucide-react';
import { toast } from 'sonner';

import 'react-big-calendar/lib/css/react-big-calendar.css';

const locales = {
  'en-US': enUS,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

interface CustomCalendarEvent extends RBCEvent {
  id: string;
  type: 'holiday' | 'leave' | 'wfh' | 'event';
  description?: string;
  location?: string;
  color?: string;
}

export default function CalendarPage() {
  const [events, setEvents] = useState<CustomCalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCalendarEvents() {
      try {
        setLoading(true);

        // Fetch Holidays
        const { data: holidays } = await supabase.from('holidays').select('*').eq('is_active', true);
        // Fetch Leave Requests (Approved)
        const { data: leaves } = await supabase.from('leave_requests').select('*, profiles(full_name)').eq('status', 'approved');
        // Fetch WFH Requests (Approved)
        const { data: wfhs } = await supabase.from('wfh_requests').select('*, profiles(full_name)').eq('status', 'approved');
        // Fetch Events
        const { data: companyEvents } = await supabase.from('events').select('*');

        const formattedEvents: CustomCalendarEvent[] = [];

        // Add Holidays
        holidays?.forEach((h: any) => {
          formattedEvents.push({
            id: h.id,
            title: `🎉 ${h.name} (Holiday)`,
            start: new Date(h.date + 'T00:00:00'),
            end: new Date(h.date + 'T23:59:59'),
            allDay: true,
            type: 'holiday',
            description: h.description || '',
          });
        });

        // Add Leaves
        leaves?.forEach((l: any) => {
          const userName = (l as any).profiles?.full_name || 'Employee';
          formattedEvents.push({
            id: l.id,
            title: `🚪 ${userName} - Leave (${l.leave_type})`,
            start: new Date(l.start_date + 'T00:00:00'),
            end: new Date(l.end_date + 'T23:59:59'),
            allDay: true,
            type: 'leave',
            description: l.reason,
          });
        });

        // Add WFH
        wfhs?.forEach((w: any) => {
          const userName = (w as any).profiles?.full_name || 'Employee';
          formattedEvents.push({
            id: w.id,
            title: `💻 ${userName} - WFH`,
            start: new Date(w.date + 'T00:00:00'),
            end: new Date(w.date + 'T23:59:59'),
            allDay: true,
            type: 'wfh',
            description: w.reason,
          });
        });

        // Add Company Events
        companyEvents?.forEach((e: any) => {
          formattedEvents.push({
            id: e.id,
            title: `📅 ${e.title}`,
            start: new Date(e.start_date),
            end: new Date(e.end_date),
            allDay: e.is_all_day,
            type: 'event',
            description: e.description || '',
            location: e.location || '',
          });
        });

        setEvents(formattedEvents);
      } catch (err: any) {
        toast.error('Failed to load calendar events');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    loadCalendarEvents();
  }, []);

  const eventStyleGetter = (event: CustomCalendarEvent) => {
    let backgroundColor = 'hsl(var(--primary))';
    let borderColor = 'hsl(var(--primary))';
    let textColor = '#ffffff';

    if (event.type === 'holiday') {
      backgroundColor = 'rgba(239, 68, 68, 0.1)';
      borderColor = 'rgb(239, 68, 68)';
      textColor = 'rgb(220, 38, 38)';
    } else if (event.type === 'leave') {
      backgroundColor = 'rgba(245, 158, 11, 0.1)';
      borderColor = 'rgb(245, 158, 11)';
      textColor = 'rgb(217, 119, 6)';
    } else if (event.type === 'wfh') {
      backgroundColor = 'rgba(59, 130, 246, 0.1)';
      borderColor = 'rgb(59, 130, 246)';
      textColor = 'rgb(37, 99, 235)';
    } else if (event.type === 'event') {
      backgroundColor = 'rgba(139, 92, 246, 0.1)';
      borderColor = 'rgb(139, 92, 246)';
      textColor = 'rgb(124, 58, 237)';
    }

    return {
      style: {
        backgroundColor,
        border: `1px solid ${borderColor}`,
        borderRadius: '6px',
        color: textColor,
        display: 'block',
        fontSize: '11px',
        fontWeight: '500',
        padding: '2px 6px',
      },
    };
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Team Calendar</h1>
        <p className="text-muted-foreground text-sm mt-1">Central schedule displaying holidays, events, WFH schedules, and leaves.</p>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-2 items-center bg-muted/30 p-3 rounded-xl border border-border">
        <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5 mr-2">
          <Info className="h-4 w-4" /> Legend:
        </span>
        <Badge variant="outline" className="border-red-500 bg-red-500/5 text-red-600 px-2.5 py-0.5 text-[10px]">
          🎉 Holiday
        </Badge>
        <Badge variant="outline" className="border-amber-500 bg-amber-500/5 text-amber-600 px-2.5 py-0.5 text-[10px]">
          🚪 Employee Leave
        </Badge>
        <Badge variant="outline" className="border-blue-500 bg-blue-500/5 text-blue-600 px-2.5 py-0.5 text-[10px]">
          💻 Work From Home (WFH)
        </Badge>
        <Badge variant="outline" className="border-purple-500 bg-purple-500/5 text-purple-600 px-2.5 py-0.5 text-[10px]">
          📅 Event
        </Badge>
      </div>

      {/* Calendar Card */}
      <Card className="border border-border bg-card shadow-sm p-4 overflow-hidden">
        <CardContent className="p-0">
          <div className="h-[600px] text-foreground">
            <Calendar
              localizer={localizer}
              events={events}
              startAccessor="start"
              endAccessor="end"
              style={{ height: '100%' }}
              eventPropGetter={eventStyleGetter}
              views={['month', 'week', 'day']}
              popup
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
