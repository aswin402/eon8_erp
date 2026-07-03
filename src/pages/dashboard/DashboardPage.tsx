import { useEffect, useState } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { supabase } from '@/lib/supabase';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import {
  Loader2,
  Users,
  Clock,
  Laptop,
  CalendarDays,
  CalendarOff,
  PartyPopper,
  Megaphone,
  AlertCircle,
  TrendingUp,
  UserCheck
} from 'lucide-react';
import { toast } from 'sonner';

export default function DashboardPage() {
  const { profile, isAdmin, user } = useAuth();
  const [stats, setStats] = useState({
    totalEmployees: 0,
    pendingLeaves: 0,
    todayWfh: 0,
    upcomingHolidays: 0,
  });
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [balances, setBalances] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        setLoading(true);
        const today = new Date().toISOString().split('T')[0];

        // 1. Load Stats
        const { count: empCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
        const { count: leaveCount } = await supabase.from('leave_requests').select('*', { count: 'exact', head: true }).eq('status', 'pending');
        const { count: wfhCount } = await supabase.from('wfh_requests').select('*', { count: 'exact', head: true }).eq('date', today).eq('status', 'approved');
        const { count: holidayCount } = await supabase.from('holidays').select('*', { count: 'exact', head: true }).gte('date', today);

        setStats({
          totalEmployees: empCount || 0,
          pendingLeaves: leaveCount || 0,
          todayWfh: wfhCount || 0,
          upcomingHolidays: holidayCount || 0,
        });

        // 2. Load Announcements
        const { data: announcementData } = await supabase
          .from('announcements')
          .select('*')
          .eq('published', true)
          .order('is_pinned', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(3);
        setAnnouncements(announcementData || []);

        // 3. Load Events
        const { data: eventData } = await supabase
          .from('events')
          .select('*')
          .gte('end_date', today)
          .order('start_date', { ascending: true })
          .limit(3);
        setEvents(eventData || []);

        // 4. Load Balances (if employee)
        if (user && !isAdmin) {
          const { data: balanceData } = await supabase
            .from('leave_balances')
            .select('*')
            .eq('user_id', user.id);
          setBalances(balanceData || []);
        }
      } catch (err: any) {
        console.error('Dashboard loading error:', err);
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, [user, isAdmin]);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary to-indigo-600 p-6 md:p-8 text-primary-foreground shadow-lg">
        <div className="relative z-10 space-y-2">
          <Badge className="bg-white/20 text-white hover:bg-white/30 border-none px-3 py-1 text-xs">
            {profile?.role === 'admin' ? 'Administrator' : 'Team Member'}
          </Badge>
          <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
            Welcome back, {profile?.full_name || 'User'}!
          </h1>
          <p className="text-primary-foreground/80 max-w-md text-sm md:text-base">
            Here is what is happening today in Eon8 ERP. You have no pending actions.
          </p>
        </div>
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-y-6 translate-x-6">
          <Users className="h-64 w-64" />
        </div>
      </div>

      {/* Admin Stats Cards */}
      {isAdmin ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="hover:shadow-md transition-all duration-300 border border-border bg-card">
            <CardContent className="p-6 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Team</p>
                <p className="text-3xl font-bold tracking-tight">{stats.totalEmployees}</p>
                <span className="text-[10px] text-green-500 flex items-center gap-1 font-medium">
                  <TrendingUp className="h-3 w-3" /> +1 this month
                </span>
              </div>
              <div className="p-3 bg-primary/10 text-primary rounded-2xl">
                <Users className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-all duration-300 border border-border bg-card">
            <CardContent className="p-6 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Pending Leaves</p>
                <p className="text-3xl font-bold tracking-tight">{stats.pendingLeaves}</p>
                <span className="text-[10px] text-amber-500 flex items-center gap-1 font-medium">
                  <Clock className="h-3 w-3" /> Requires review
                </span>
              </div>
              <div className="p-3 bg-amber-500/10 text-amber-500 rounded-2xl">
                <Clock className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-all duration-300 border border-border bg-card">
            <CardContent className="p-6 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Today WFH</p>
                <p className="text-3xl font-bold tracking-tight">{stats.todayWfh}</p>
                <span className="text-[10px] text-blue-500 flex items-center gap-1 font-medium">
                  <Laptop className="h-3 w-3" /> Working remotely
                </span>
              </div>
              <div className="p-3 bg-blue-500/10 text-blue-500 rounded-2xl">
                <Laptop className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-all duration-300 border border-border bg-card">
            <CardContent className="p-6 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Upcoming Holidays</p>
                <p className="text-3xl font-bold tracking-tight">{stats.upcomingHolidays}</p>
                <span className="text-[10px] text-purple-500 flex items-center gap-1 font-medium">
                  <CalendarDays className="h-3 w-3" /> View holiday list
                </span>
              </div>
              <div className="p-3 bg-purple-500/10 text-purple-500 rounded-2xl">
                <CalendarOff className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        /* Employee Balances Cards */
        <div className="grid gap-4 sm:grid-cols-3">
          {balances.map((bal: any) => (
            <Card key={bal.id} className="hover:shadow-md transition-all duration-300 border border-border bg-card">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="capitalize border-primary/20 bg-primary/5 text-primary px-2 py-0.5 text-xs">
                    {bal.leave_type} Leave
                  </Badge>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold tracking-tight text-foreground">{bal.remaining}</span>
                  <span className="text-sm text-muted-foreground">/ {bal.total} days remaining</span>
                </div>
                <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-primary h-full rounded-full transition-all duration-500"
                    style={{ width: `${(bal.remaining / bal.total) * 100}%` }}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
          {balances.length === 0 && (
            <Card className="col-span-3 border border-dashed border-border bg-card p-6 flex flex-col items-center justify-center text-center">
              <AlertCircle className="h-8 w-8 text-muted-foreground mb-2" />
              <p className="text-sm font-medium text-foreground">No Leave Balance Configured</p>
              <p className="text-xs text-muted-foreground mt-1">Please ask your administrator to configure your leave allowance.</p>
            </Card>
          )}
        </div>
      )}

      {/* Main Grid content */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Left column: Feed and Timeline */}
        <div className="md:col-span-2 space-y-6">
          {/* Announcements Widget */}
          <Card className="border border-border bg-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="space-y-1">
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <Megaphone className="h-5 w-5 text-primary" />
                  Recent Announcements
                </CardTitle>
                <CardDescription>Stay updated with company broadcasts</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 mt-2">
              {announcements.map((ann) => (
                <div key={ann.id} className="relative p-4 rounded-xl border border-border bg-muted/30 hover:bg-muted/50 transition-colors duration-200">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-sm text-foreground flex items-center gap-2">
                      {ann.is_pinned && <span className="text-primary text-xs">📌</span>}
                      {ann.title}
                    </h3>
                    <Badge className={
                      ann.priority === 'urgent' ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20 border-none' :
                      ann.priority === 'high' ? 'bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 border-none' :
                      'bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 border-none'
                    }>
                      {ann.priority}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{ann.content}</p>
                  <p className="text-[10px] text-muted-foreground/60 mt-3 text-right">
                    Posted on {new Date(ann.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
              {announcements.length === 0 && (
                <div className="text-center py-8 text-muted-foreground text-sm flex flex-col items-center gap-2">
                  <Megaphone className="h-8 w-8 text-muted-foreground/40" />
                  <p>No announcements yet.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Events Widget */}
          <Card className="border border-border bg-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="space-y-1">
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <PartyPopper className="h-5 w-5 text-primary" />
                  Upcoming Events
                </CardTitle>
                <CardDescription>Team activities and meetings</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 mt-2">
              {events.map((evt) => (
                <div key={evt.id} className="flex gap-4 p-3 rounded-xl border border-border bg-muted/20 hover:bg-muted/40 transition-colors">
                  <div className="flex flex-col items-center justify-center px-4 bg-primary/5 text-primary rounded-xl font-semibold border border-primary/10">
                    <span className="text-xs uppercase text-primary/70">
                      {new Date(evt.start_date).toLocaleString('default', { month: 'short' })}
                    </span>
                    <span className="text-xl font-extrabold tracking-tight">
                      {new Date(evt.start_date).getDate()}
                    </span>
                  </div>
                  <div className="flex-1 space-y-1 py-1">
                    <h4 className="font-semibold text-sm text-foreground">{evt.title}</h4>
                    <p className="text-xs text-muted-foreground line-clamp-1">{evt.description}</p>
                    <p className="text-[10px] text-muted-foreground/60">
                      📍 {evt.location || 'Online'} | 🕒 {new Date(evt.start_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))}
              {events.length === 0 && (
                <div className="text-center py-8 text-muted-foreground text-sm flex flex-col items-center gap-2">
                  <PartyPopper className="h-8 w-8 text-muted-foreground/40" />
                  <p>No upcoming events.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right column: Calendar and Quick Links */}
        <div className="space-y-6">
          <Card className="border border-border bg-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-primary" /> Calendar View
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 flex justify-center">
              <Calendar mode="single" className="border rounded-xl" />
            </CardContent>
          </Card>

          <Card className="border border-border bg-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-bold">Quick Actions</CardTitle>
              <CardDescription>Shortcut links to typical actions</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2 mt-2">
              <Link to="/leave" className={buttonVariants({ variant: "outline", className: "w-full flex justify-start items-center gap-2 h-10 border border-border bg-background" })}>
                <Clock className="h-4 w-4 text-primary" /> Apply Leave
              </Link>
              <Link to="/wfh" className={buttonVariants({ variant: "outline", className: "w-full flex justify-start items-center gap-2 h-10 border border-border bg-background" })}>
                <Laptop className="h-4 w-4 text-primary" /> Request WFH
              </Link>
              <Link to="/profile" className={buttonVariants({ variant: "outline", className: "w-full flex justify-start items-center gap-2 h-10 border border-border bg-background" })}>
                <UserCheck className="h-4 w-4 text-primary" /> My Profile
              </Link>
              {isAdmin && (
                <Link to="/employees" className={buttonVariants({ variant: "outline", className: "w-full flex justify-start items-center gap-2 h-10 border border-border bg-background" })}>
                  <Users className="h-4 w-4 text-primary" /> Manage Team
                </Link>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
