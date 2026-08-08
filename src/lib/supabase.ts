import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Detect if we should use Mock Mode
const isMockMode =
  !supabaseUrl ||
  !supabaseAnonKey ||
  supabaseUrl.includes('placeholder') ||
  supabaseUrl.includes('your-') ||
  supabaseAnonKey.includes('placeholder') ||
  supabaseAnonKey.includes('your-');

// ============================================================
// MOCK DATABASE & CLIENT IMPLEMENTATION
// ============================================================

export interface MockUser {
  id: string;
  email: string;
  user_metadata: {
    full_name?: string;
    role?: 'admin' | 'employee';
  };
}

class LocalStorageDatabase {
  private getTable<T>(name: string): T[] {
    const data = localStorage.getItem(`eon8_db_${name}`);
    return data ? JSON.parse(data) : [];
  }

  private setTable<T>(name: string, data: T[]): void {
    localStorage.setItem(`eon8_db_${name}`, JSON.stringify(data));
  }

  constructor() {
    this.seedDefaults();
  }

  public seedDefaults() {
    if (localStorage.getItem('eon8_db_seeded_v3')) return;

    // Seed Profiles
    this.setTable('profiles', [
      {
        id: 'admin-uuid-1',
        email: 'admin@eon8.com',
        full_name: 'Arjun Mehta',
        avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
        role: 'admin',
        department: 'Management',
        designation: 'Director of Engineering',
        phone: '+91 98765 43210',
        date_of_birth: '1985-05-15',
        date_of_join: '2023-01-10',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: 'employee-uuid-1',
        email: 'employee@eon8.com',
        full_name: 'Priya Sharma',
        avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
        role: 'employee',
        department: 'Engineering',
        designation: 'Senior Frontend Developer',
        phone: '+91 98765 00001',
        date_of_birth: '1995-10-22',
        date_of_join: '2024-02-15',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: 'employee-uuid-2',
        email: 'rohan@eon8.com',
        full_name: 'Rohan Gupta',
        avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
        role: 'employee',
        department: 'Engineering',
        designation: 'Backend Engineer',
        phone: '+91 98765 00002',
        date_of_birth: '1997-08-14',
        date_of_join: '2024-05-01',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: 'employee-uuid-3',
        email: 'sneha@eon8.com',
        full_name: 'Sneha Rao',
        avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80',
        role: 'employee',
        department: 'Marketing',
        designation: 'Social Media Lead',
        phone: '+91 98765 00003',
        date_of_birth: '1996-03-05',
        date_of_join: '2024-01-15',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: 'employee-uuid-4',
        email: 'vikram@eon8.com',
        full_name: 'Vikram Malhotra',
        avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
        role: 'employee',
        department: 'HR',
        designation: 'Talent Acquisition Specialist',
        phone: '+91 98765 00004',
        date_of_birth: '1993-11-30',
        date_of_join: '2023-09-01',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ]);

    // Seed Work Schedule
    this.setTable('work_schedule', [
      { id: '1', day_of_week: 0, is_working: false, start_time: null, end_time: null },
      { id: '2', day_of_week: 1, is_working: true, start_time: '09:00', end_time: '18:00' },
      { id: '3', day_of_week: 2, is_working: true, start_time: '09:00', end_time: '18:00' },
      { id: '4', day_of_week: 3, is_working: true, start_time: '09:00', end_time: '18:00' },
      { id: '5', day_of_week: 4, is_working: true, start_time: '09:00', end_time: '18:00' },
      { id: '6', day_of_week: 5, is_working: true, start_time: '09:00', end_time: '18:00' },
      { id: '7', day_of_week: 6, is_working: false, start_time: null, end_time: null },
    ]);

    // Seed Date Overrides (e.g., special working Saturday)
    this.setTable('date_overrides', []);

    // Seed Holidays
    const currentYear = new Date().getFullYear();
    this.setTable('holidays', [
      {
        id: 'h1',
        name: 'New Year Day',
        date: `${currentYear}-01-01`,
        type: 'public',
        description: 'New Year celebration',
        is_active: true,
        created_by: 'admin-uuid-1',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: 'h2',
        name: 'Independence Day',
        date: `${currentYear}-08-15`,
        type: 'public',
        description: 'National holiday',
        is_active: true,
        created_by: 'admin-uuid-1',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: 'h3',
        name: 'Christmas',
        date: `${currentYear}-12-25`,
        type: 'public',
        description: 'Christmas festival',
        is_active: true,
        created_by: 'admin-uuid-1',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ]);

    // Seed Leave Balances
    this.setTable('leave_balances', [
      { id: 'b1', user_id: 'admin-uuid-1', leave_type: 'casual', total: 12, used: 2, year: currentYear },
      { id: 'b2', user_id: 'admin-uuid-1', leave_type: 'sick', total: 10, used: 1, year: currentYear },
      { id: 'b3', user_id: 'admin-uuid-1', leave_type: 'earned', total: 15, used: 0, year: currentYear },
      { id: 'b4', user_id: 'employee-uuid-1', leave_type: 'casual', total: 12, used: 4, year: currentYear },
      { id: 'b5', user_id: 'employee-uuid-1', leave_type: 'sick', total: 10, used: 2, year: currentYear },
      { id: 'b6', user_id: 'employee-uuid-1', leave_type: 'earned', total: 15, used: 5, year: currentYear },
      { id: 'b7', user_id: 'employee-uuid-2', leave_type: 'casual', total: 12, used: 1, year: currentYear },
      { id: 'b8', user_id: 'employee-uuid-2', leave_type: 'sick', total: 10, used: 0, year: currentYear },
      { id: 'b9', user_id: 'employee-uuid-2', leave_type: 'earned', total: 15, used: 2, year: currentYear },
      { id: 'b10', user_id: 'employee-uuid-3', leave_type: 'casual', total: 12, used: 3, year: currentYear },
      { id: 'b11', user_id: 'employee-uuid-3', leave_type: 'sick', total: 10, used: 1, year: currentYear },
      { id: 'b12', user_id: 'employee-uuid-3', leave_type: 'earned', total: 15, used: 0, year: currentYear },
      { id: 'b13', user_id: 'employee-uuid-4', leave_type: 'casual', total: 12, used: 0, year: currentYear },
      { id: 'b14', user_id: 'employee-uuid-4', leave_type: 'sick', total: 10, used: 0, year: currentYear },
      { id: 'b15', user_id: 'employee-uuid-4', leave_type: 'earned', total: 15, used: 1, year: currentYear },
    ]);

    // Seed Leave Requests
    this.setTable('leave_requests', [
      {
        id: 'l1',
        user_id: 'employee-uuid-1',
        leave_type: 'casual',
        start_date: `${currentYear}-07-10`,
        end_date: `${currentYear}-07-12`,
        days_count: 3,
        reason: 'Family gathering out of town',
        status: 'approved',
        approved_by: 'admin-uuid-1',
        admin_remarks: 'Have a good trip',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: 'l2',
        user_id: 'employee-uuid-1',
        leave_type: 'sick',
        start_date: `${currentYear}-07-24`,
        end_date: `${currentYear}-07-25`,
        days_count: 2,
        reason: 'Down with flu',
        status: 'pending',
        approved_by: null,
        admin_remarks: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ]);

    // Seed WFH Requests
    this.setTable('wfh_requests', [
      {
        id: 'w1',
        user_id: 'employee-uuid-1',
        date: `${currentYear}-07-08`,
        reason: 'Broadband installation at home',
        status: 'approved',
        approved_by: 'admin-uuid-1',
        admin_remarks: 'Approved',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ]);

    // Seed Events
    this.setTable('events', [
      {
        id: 'e1',
        title: 'Q3 All Hands Meeting',
        description: 'Company-wide updates and review of Q2 goals.',
        event_type: 'company_wide',
        start_date: `${currentYear}-07-15T10:00:00Z`,
        end_date: `${currentYear}-07-15T12:00:00Z`,
        location: 'Zoom Conference Room',
        is_all_day: false,
        created_by: 'admin-uuid-1',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: 'e2',
        title: 'React v19 Workshop',
        description: 'Interactive session exploring new features in React 19.',
        event_type: 'training',
        start_date: `${currentYear}-07-20T14:00:00Z`,
        end_date: `${currentYear}-07-20T16:00:00Z`,
        location: 'Engineering Hub',
        is_all_day: false,
        created_by: 'admin-uuid-1',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ]);

    // Seed Announcements
    this.setTable('announcements', [
      {
        id: 'a1',
        title: 'New Leave Policy Guidelines',
        content: 'We have updated our employee handbook with new guidelines for maternity and paternity leaves. Please review them under settings.',
        priority: 'high',
        is_pinned: true,
        published: true,
        created_by: 'admin-uuid-1',
        created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
        updated_at: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
      {
        id: 'a2',
        title: 'CelestiaLabs Annual Outing',
        content: 'Save the date! Our annual company outing is planned for September 10th. Details on the location and logistics will be shared soon.',
        priority: 'normal',
        is_pinned: false,
        published: true,
        created_by: 'admin-uuid-1',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ]);

    // Seed Notifications
    this.setTable('notifications', [
      {
        id: 'n1',
        user_id: 'employee-uuid-1',
        type: 'leave_approved',
        title: 'Leave Request Approved',
        message: 'Your casual leave request from 2026-07-10 to 2026-07-12 has been approved by Arjun Mehta.',
        link: '/leave',
        is_read: false,
        metadata: { leave_id: 'l1' },
        created_at: new Date().toISOString(),
      },
    ]);

    localStorage.setItem('eon8_db_seeded_v3', 'true');
  }

  public get<T>(table: string): T[] {
    return this.getTable<T>(table);
  }

  public set<T>(table: string, data: T[]): void {
    this.setTable<T>(table, data);
  }
}

export const mockDb = new LocalStorageDatabase();

// ============================================================
// MOCK CLIENT QUERY BUILDER
// ============================================================

class MockQueryBuilder {
  private table: string;
  private data: any[];
  private isSingle = false;
  private shouldCount = false;
  private isDelete = false;
  private updateValues: any = null;
  private insertValues: any = null;

  constructor(table: string) {
    this.table = table;
    this.data = mockDb.get(table);
  }

  select(_columns: string = '*', options?: { count?: string; head?: boolean }) {
    if (options?.count) {
      this.shouldCount = true;
    }
    return this;
  }

  eq(column: string, value: any) {
    this.data = this.data.filter((item) => item[column] === value);
    return this;
  }

  in(column: string, values: any[]) {
    this.data = this.data.filter((item) => values.includes(item[column]));
    return this;
  }

  or(filterString: string) {
    // Basic mock of or filters (e.g. `full_name.ilike.%s%,email.ilike.%s%`)
    const parts = filterString.split(',');
    this.data = this.data.filter((item) => {
      return parts.some((part) => {
        const [col, _op, val] = part.split('.');
        const cleanVal = (val || '').replace(/%/g, '').toLowerCase();
        const itemVal = String(item[col] || '').toLowerCase();
        return itemVal.includes(cleanVal);
      });
    });
    return this;
  }

  gte(column: string, value: any) {
    this.data = this.data.filter((item) => item[column] >= value);
    return this;
  }

  lte(column: string, value: any) {
    this.data = this.data.filter((item) => item[column] <= value);
    return this;
  }

  order(column: string, options?: { ascending?: boolean }) {
    const asc = options?.ascending !== false;
    this.data.sort((a, b) => {
      if (a[column] < b[column]) return asc ? -1 : 1;
      if (a[column] > b[column]) return asc ? 1 : -1;
      return 0;
    });
    return this;
  }

  limit(count: number) {
    this.data = this.data.slice(0, count);
    return this;
  }

  single() {
    this.isSingle = true;
    return this;
  }

  // Execution methods
  async then(resolve: any) {
    try {
      const response = await this.execute();
      resolve(response);
    } catch (e) {
      resolve({ data: null, error: e, count: 0 });
    }
  }

  private async execute() {
    if (this.isDelete) {
      const tableData = mockDb.get<any>(this.table);
      const matchIds = this.data.map((item) => item.id);
      const updatedTable = tableData.filter((item) => !matchIds.includes(item.id));
      mockDb.set(this.table, updatedTable);
      return { data: null, error: null };
    }

    if (this.updateValues) {
      const tableData = mockDb.get<any>(this.table);
      let updatedItems: any[] = [];
      const matchIds = this.data.map((item) => item.id);
      const updatedTable = tableData.map((item) => {
        if (matchIds.includes(item.id)) {
          const updated = {
            ...item,
            ...this.updateValues,
            updated_at: new Date().toISOString(),
          };
          updatedItems.push(updated);
          return updated;
        }
        return item;
      });
      mockDb.set(this.table, updatedTable);
      this.data = updatedItems;
      this.handleTriggers(updatedItems, 'update');
      return { data: this.isSingle ? updatedItems[0] || null : updatedItems, error: null };
    }

    if (this.insertValues) {
      const list = Array.isArray(this.insertValues) ? this.insertValues : [this.insertValues];
      const tableData = mockDb.get<any>(this.table);
      const newItems = list.map((item) => {
        const newItem = {
          id: item.id || Math.random().toString(36).substr(2, 9),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          ...item,
        };
        tableData.push(newItem);
        return newItem;
      });
      mockDb.set(this.table, tableData);
      this.data = newItems;
      this.handleTriggers(newItems, 'insert');
      return { data: this.isSingle ? newItems[0] || null : newItems, error: null };
    }

    let result: any = this.data;
    if (this.isSingle) {
      result = this.data[0] || null;
    }

    // Resolve profiles joins in mocked tables
    if (Array.isArray(result)) {
      result = result.map((item) => {
        const mapped = { ...item };
        if (item.user_id) {
          const profiles = mockDb.get<any>('profiles');
          mapped.profiles = profiles.find((p) => p.id === item.user_id) || null;
        }
        return mapped;
      });
    } else if (result && result.user_id) {
      const profiles = mockDb.get<any>('profiles');
      result.profiles = profiles.find((p) => p.id === result.user_id) || null;
    }

    return {
      data: result,
      error: null,
      count: this.shouldCount ? this.data.length : null,
    };
  }

  // Mutation operations
  insert(values: any | any[]) {
    this.insertValues = values;
    return this;
  }

  update(values: any) {
    this.updateValues = values;
    return this;
  }

  delete() {
    this.isDelete = true;
    return this;
  }

  private handleTriggers(items: any[], action: 'insert' | 'update') {
    // 1. Leave Approval balance update
    if (this.table === 'leave_requests' && action === 'update') {
      items.forEach((leave) => {
        if (leave.status === 'approved') {
          const balances = mockDb.get<any>('leave_balances');
          const currentYear = new Date(leave.start_date).getFullYear();
          const balance = balances.find(
            (b: any) =>
              b.user_id === leave.user_id &&
              b.leave_type === leave.leave_type &&
              b.year === currentYear
          );
          if (balance) {
            balance.used = Number(balance.used) + Number(leave.days_count);
            mockDb.set('leave_balances', balances);
          }

          // Create notification
          const notifications = mockDb.get<any>('notifications');
          notifications.push({
            id: Math.random().toString(36).substr(2, 9),
            user_id: leave.user_id,
            type: 'leave_approved',
            title: 'Leave Approved',
            message: `Your leave request for ${leave.leave_type} (${leave.start_date} to ${leave.end_date}) has been approved.`,
            link: '/leave',
            is_read: false,
            created_at: new Date().toISOString(),
          });
          mockDb.set('notifications', notifications);
        } else if (leave.status === 'rejected') {
          // Create notification
          const notifications = mockDb.get<any>('notifications');
          notifications.push({
            id: Math.random().toString(36).substr(2, 9),
            user_id: leave.user_id,
            type: 'leave_rejected',
            title: 'Leave Rejected',
            message: `Your leave request for ${leave.leave_type} has been rejected.`,
            link: '/leave',
            is_read: false,
            created_at: new Date().toISOString(),
          });
          mockDb.set('notifications', notifications);
        }
      });
    }

    // 2. WFH Approval notify
    if (this.table === 'wfh_requests' && action === 'update') {
      items.forEach((wfh) => {
        if (wfh.status === 'approved' || wfh.status === 'rejected') {
          const notifications = mockDb.get<any>('notifications');
          notifications.push({
            id: Math.random().toString(36).substr(2, 9),
            user_id: wfh.user_id,
            type: wfh.status === 'approved' ? 'wfh_approved' : 'wfh_rejected',
            title: wfh.status === 'approved' ? 'WFH Approved' : 'WFH Rejected',
            message: `Your WFH request for ${wfh.date} has been ${wfh.status}.`,
            link: '/wfh',
            is_read: false,
            created_at: new Date().toISOString(),
          });
          mockDb.set('notifications', notifications);
        }
      });
    }
  }
}

// ============================================================
// MOCK CLIENT DEFINITION
// ============================================================

const mockSupabase = {
  from(table: string) {
    return new MockQueryBuilder(table);
  },

  auth: {
    async signInWithPassword({ email, password }: any) {
      const profiles = mockDb.get<any>('profiles');
      const profile = profiles.find((p: any) => p.email === email);

      // Simulating simple password matches
      if (profile && password === (email.includes('admin') ? 'admin123' : 'employee123')) {
        const user = {
          id: profile.id,
          email: profile.email,
          user_metadata: {
            full_name: profile.full_name,
            role: profile.role,
          },
        };
        const session = {
          access_token: 'mock-jwt-token',
          token_type: 'bearer',
          expires_in: 3600,
          refresh_token: 'mock-refresh-token',
          user,
        };

        localStorage.setItem('eon8_mock_session', JSON.stringify(session));
        this.triggerAuthChange('SIGNED_IN', session);

        return { data: { user, session }, error: null };
      }
      return { data: { user: null, session: null }, error: new Error('Invalid email or password') };
    },

    async signUp({ email, password: _password, options }: any) {
      const profiles = mockDb.get<any>('profiles');
      if (profiles.some((p: any) => p.email === email)) {
        return { data: null, error: new Error('User already exists') };
      }

      const id = 'user-uuid-' + Math.random().toString(36).substr(2, 9);
      const fullName = options?.data?.full_name || '';
      const role = options?.data?.role || 'employee';

      // Insert new profile
      profiles.push({
        id,
        email,
        full_name: fullName,
        role,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      mockDb.set('profiles', profiles);

      // Initialize leave balances
      const currentYear = new Date().getFullYear();
      const balances = mockDb.get<any>('leave_balances');
      balances.push(
        { id: Math.random().toString(36).substr(2, 9), user_id: id, leave_type: 'casual', total: 12, used: 0, year: currentYear },
        { id: Math.random().toString(36).substr(2, 9), user_id: id, leave_type: 'sick', total: 10, used: 0, year: currentYear },
        { id: Math.random().toString(36).substr(2, 9), user_id: id, leave_type: 'earned', total: 15, used: 0, year: currentYear }
      );
      mockDb.set('leave_balances', balances);

      const user = { id, email, user_metadata: { full_name: fullName, role } };
      return { data: { user }, error: null };
    },

    async signOut() {
      localStorage.removeItem('eon8_mock_session');
      this.triggerAuthChange('SIGNED_OUT', null);
      return { error: null };
    },

    async getSession() {
      const sessionData = localStorage.getItem('eon8_mock_session');
      if (sessionData) {
        return { data: { session: JSON.parse(sessionData) }, error: null };
      }
      return { data: { session: null }, error: null };
    },

    async resetPasswordForEmail(email: string, _options?: any) {
      console.log(`[Mock Auth] Reset link requested for ${email}`);
      return { data: {}, error: null };
    },

    async updateUser(attributes: any) {
      const sessionData = localStorage.getItem('eon8_mock_session');
      if (!sessionData) return { data: null, error: new Error('No active session') };

      const session = JSON.parse(sessionData);
      const user = { ...session.user, ...attributes };
      session.user = user;
      localStorage.setItem('eon8_mock_session', JSON.stringify(session));

      return { data: { user }, error: null };
    },

    // Simple listener simulation
    listeners: [] as Array<(event: string, session: any) => void>,
    onAuthStateChange(callback: (event: string, session: any) => void) {
      this.listeners.push(callback);
      // Trigger initial call if session exists
      const sessionData = localStorage.getItem('eon8_mock_session');
      if (sessionData) {
        callback('INITIAL_SESSION', JSON.parse(sessionData));
      } else {
        callback('INITIAL_SESSION', null);
      }

      return {
        data: {
          subscription: {
            unsubscribe: () => {
              this.listeners = this.listeners.filter((cb) => cb !== callback);
            },
          },
        },
      };
    },

    triggerAuthChange(event: string, session: any) {
      this.listeners.forEach((cb) => cb(event, session));
    },

    // Admin commands mock
    admin: {
      async createUser(values: any) {
        const email = values.email;
        const fullName = values.user_metadata?.full_name || '';
        const role = values.user_metadata?.role || 'employee';

        const profiles = mockDb.get<any>('profiles');
        const id = 'user-uuid-' + Math.random().toString(36).substr(2, 9);

        const newProfile = {
          id,
          email,
          full_name: fullName,
          role,
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        profiles.push(newProfile);
        mockDb.set('profiles', profiles);

        // Init leave balances
        const currentYear = new Date().getFullYear();
        const balances = mockDb.get<any>('leave_balances');
        balances.push(
          { id: Math.random().toString(36).substr(2, 9), user_id: id, leave_type: 'casual', total: 12, used: 0, year: currentYear },
          { id: Math.random().toString(36).substr(2, 9), user_id: id, leave_type: 'sick', total: 10, used: 0, year: currentYear },
          { id: Math.random().toString(36).substr(2, 9), user_id: id, leave_type: 'earned', total: 15, used: 0, year: currentYear }
        );
        mockDb.set('leave_balances', balances);

        return { data: { user: { id, email } }, error: null };
      },
    },
  },

  storage: {
    from(_bucket: string) {
      return {
        async upload(path: string, _file: File, _options?: any) {
          // Just return mock URL
          return { data: { path }, error: null };
        },
        getPublicUrl(_path: string) {
          // Simple placeholder avatar on mock upload
          return { data: { publicUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80' } };
        },
      };
    },
  },

  channel(_name: string) {
    return {
      on(_event: string, _filter: any, _callback: any) {
        // Simulated subscription hook
        return this;
      },
      subscribe() {
        return this;
      },
    };
  },

  removeChannel(_channel: any) {
    // No-op mock
  },
};

// ============================================================
// EXPORT ACTIVE CLIENT
// ============================================================

export const supabase = isMockMode
  ? (mockSupabase as any)
  : createClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    });

console.log(`[Eon8 ERP] Connected to ${isMockMode ? 'Mock LocalStorage Database' : 'Production Supabase Backend'}`);
export const isMock = isMockMode;
