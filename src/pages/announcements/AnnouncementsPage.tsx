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
import { Loader2, Plus, Megaphone, Calendar, User, Pin } from 'lucide-react';
import { toast } from 'sonner';

const announcementSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters'),
  content: z.string().min(10, 'Content must be at least 10 characters'),
  priority: z.enum(['low', 'normal', 'high', 'urgent']),
  is_pinned: z.boolean(),
});

type AnnouncementFormValues = z.infer<typeof announcementSchema>;

export default function AnnouncementsPage() {
  const { isAdmin, user } = useAuth();
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<AnnouncementFormValues>({
    resolver: zodResolver(announcementSchema),
    defaultValues: {
      title: '',
      content: '',
      priority: 'normal',
      is_pinned: false,
    },
  });

  const loadAnnouncements = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('announcements')
        .select('*, profiles(full_name)')
        .eq('published', true)
        .order('is_pinned', { ascending: false })
        .order('created_at', { ascending: false });
      if (error) throw error;
      setAnnouncements(data || []);
    } catch (err: any) {
      toast.error('Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const onSubmit = async (values: AnnouncementFormValues) => {
    try {
      const { error } = await supabase.from('announcements').insert({
        title: values.title,
        content: values.content,
        priority: values.priority,
        is_pinned: values.is_pinned,
        published: true,
        created_by: user?.id,
      });

      if (error) throw error;
      toast.success('Announcement broadcasted successfully');
      setIsDialogOpen(false);
      form.reset();
      loadAnnouncements();
    } catch (err: any) {
      toast.error(err.message || 'Failed to publish announcement');
    }
  };

  if (loading && announcements.length === 0) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Announcements</h1>
          <p className="text-muted-foreground text-sm mt-1">Read noticeboards and updates published by company leaders.</p>
        </div>
        {isAdmin && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger render={
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" /> Broadcast News
              </Button>
            } />
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Publish Announcement</DialogTitle>
                <DialogDescription>
                  Send an update to the company notice board feed.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit as any)} className="space-y-4 py-2">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title *</FormLabel>
                        <FormControl>
                          <Input placeholder="Upcoming Maintenance" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="priority"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Priority</FormLabel>
                        <Select onValueChange={(val: any) => field.onChange(val)} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select priority" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="low">Low</SelectItem>
                            <SelectItem value="normal">Normal</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                            <SelectItem value="urgent">Urgent</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex items-center space-x-2 pt-2">
                    <FormField
                      control={form.control}
                      name="is_pinned"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>Pin to Top</FormLabel>
                          </div>
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Announcement Content *</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Type details of your announcement..." {...field} className="min-h-[120px]" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full">
                    Broadcast Announcement
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Announcements Feed list */}
      <div className="space-y-4">
        {announcements.map((ann: any) => (
          <Card key={ann.id} className={`border border-border bg-card shadow-sm transition-all hover:shadow duration-200 overflow-hidden relative ${ann.is_pinned ? 'border-primary/40 bg-primary/5' : ''}`}>
            {ann.is_pinned && (
              <div className="absolute right-4 top-4 text-primary flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider">
                <Pin className="h-3.5 w-3.5 fill-current" /> Pinned
              </div>
            )}
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className={
                  ann.priority === 'urgent' ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20 border-none' :
                  ann.priority === 'high' ? 'bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 border-none' :
                  ann.priority === 'normal' ? 'bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 border-none' :
                  'bg-muted-foreground/10 text-muted-foreground hover:bg-muted-foreground/20 border-none'
                }>
                  {ann.priority} priority
                </Badge>
              </div>
              <CardTitle className="text-xl font-bold mt-2 text-foreground">{ann.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">{ann.content}</p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground/80 border-t pt-3 flex-wrap">
                <span className="flex items-center gap-1"><User className="h-3.5 w-3.5" /> Published by: <span className="font-semibold text-foreground">{ann.profiles?.full_name || 'Administrator'}</span></span>
                <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {new Date(ann.created_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
              </div>
            </CardContent>
          </Card>
        ))}
        {announcements.length === 0 && (
          <Card className="border border-dashed border-border bg-card p-12 text-center flex flex-col items-center justify-center">
            <Megaphone className="h-10 w-10 text-muted-foreground/30 mb-3" />
            <h3 className="font-semibold text-lg">Empty Notice Board</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-xs">There are no updates posted on the notice board.</p>
          </Card>
        )}
      </div>
    </div>
  );
}
