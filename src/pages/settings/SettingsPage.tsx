import { useEffect, useState } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, Save, Clock, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';

const DAYS_OF_WEEK = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export default function SettingsPage() {
  const { isAdmin } = useAuth();
  const [schedule, setSchedule] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Policies defaults state
  const [leavePolicy, setLeavePolicy] = useState({
    casualLimit: 12,
    sickLimit: 10,
    earnedLimit: 15,
  });

  const loadSettings = async () => {
    try {
      setLoading(true);
      // Fetch schedule
      const { data, error } = await supabase
        .from('work_schedule')
        .select('*')
        .order('day_of_week', { ascending: true });
      if (error) throw error;
      setSchedule(data || []);

      // Simulating policies load (since it is a metadata setting, we mock/retrieve from local limits)
      const policyData = localStorage.getItem('eon8_leave_policy');
      if (policyData) {
        setLeavePolicy(JSON.parse(policyData));
      }
    } catch (err: any) {
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleWorkingChange = (index: number, isChecked: boolean) => {
    setSchedule((prev) =>
      prev.map((item, idx) => {
        if (idx === index) {
          return {
            ...item,
            is_working: isChecked,
            start_time: isChecked ? item.start_time || '09:00' : null,
            end_time: isChecked ? item.end_time || '18:00' : null,
          };
        }
        return item;
      })
    );
  };

  const handleTimeChange = (index: number, field: 'start_time' | 'end_time', value: string) => {
    setSchedule((prev) =>
      prev.map((item, idx) => {
        if (idx === index) {
          return { ...item, [field]: value };
        }
        return item;
      })
    );
  };

  const handleSaveSchedule = async () => {
    try {
      setSaving(true);
      for (const day of schedule) {
        const { error } = await supabase
          .from('work_schedule')
          .update({
            is_working: day.is_working,
            start_time: day.start_time,
            end_time: day.end_time,
          })
          .eq('id', day.id);

        if (error) throw error;
      }

      // Save policies
      localStorage.setItem('eon8_leave_policy', JSON.stringify(leavePolicy));

      toast.success('Settings updated successfully');
      loadSettings();
    } catch (err: any) {
      toast.error(err.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center p-6 space-y-4">
        <ShieldAlert className="h-12 w-12 text-destructive" />
        <h3 className="text-lg font-bold text-foreground">Access Denied</h3>
        <p className="text-sm text-muted-foreground max-w-sm">Only administrators are authorized to access the system settings panel.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">System Settings</h1>
          <p className="text-muted-foreground text-sm mt-1">Configure default working hours, schedules, and leave allowances.</p>
        </div>
        <Button className="flex items-center gap-2 h-10" onClick={handleSaveSchedule} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Changes
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Left schedule card */}
        <div className="md:col-span-2">
          <Card className="border border-border bg-card shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" /> Weekly Work Schedule
              </CardTitle>
              <CardDescription>Specify business working days and hours for calendar localizer calculations.</CardDescription>
            </CardHeader>
            <CardContent className="mt-4 space-y-4">
              {schedule.map((day, idx) => (
                <div key={day.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-border rounded-xl gap-4 bg-muted/20">
                  <div className="flex items-center space-x-3">
                    <Checkbox
                      id={`day-${day.id}`}
                      checked={day.is_working}
                      onCheckedChange={(checked) => handleWorkingChange(idx, !!checked)}
                    />
                    <label htmlFor={`day-${day.id}`} className="text-sm font-semibold text-foreground select-none">
                      {DAYS_OF_WEEK[day.day_of_week]}
                    </label>
                  </div>
                  {day.is_working ? (
                    <div className="flex items-center space-x-2">
                      <Input
                        type="time"
                        value={day.start_time || '09:00'}
                        onChange={(e) => handleTimeChange(idx, 'start_time', e.target.value)}
                        className="h-9 w-[110px] text-sm bg-background border border-border"
                      />
                      <span className="text-xs text-muted-foreground">to</span>
                      <Input
                        type="time"
                        value={day.end_time || '18:00'}
                        onChange={(e) => handleTimeChange(idx, 'end_time', e.target.value)}
                        className="h-9 w-[110px] text-sm bg-background border border-border"
                      />
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground italic select-none py-2 pr-10">Weekend / Off day</span>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right limits card */}
        <div className="space-y-6">
          <Card className="border border-border bg-card shadow-sm">
            <CardHeader>
              <CardTitle className="text-base font-bold">Leave Policy Allowances</CardTitle>
              <CardDescription>Default yearly day limits for newly registered employee accounts.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 mt-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase">Casual Leaves</label>
                <Input
                  type="number"
                  value={leavePolicy.casualLimit}
                  onChange={(e) => setLeavePolicy((prev) => ({ ...prev, casualLimit: Number(e.target.value) }))}
                  className="bg-background border border-border"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase">Sick Leaves</label>
                <Input
                  type="number"
                  value={leavePolicy.sickLimit}
                  onChange={(e) => setLeavePolicy((prev) => ({ ...prev, sickLimit: Number(e.target.value) }))}
                  className="bg-background border border-border"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase">Earned Leaves</label>
                <Input
                  type="number"
                  value={leavePolicy.earnedLimit}
                  onChange={(e) => setLeavePolicy((prev) => ({ ...prev, earnedLimit: Number(e.target.value) }))}
                  className="bg-background border border-border"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
