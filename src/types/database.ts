export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string
          avatar_url: string | null
          role: 'admin' | 'employee'
          department: string | null
          designation: string | null
          phone: string | null
          date_of_birth: string | null
          date_of_join: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string
          avatar_url?: string | null
          role?: 'admin' | 'employee'
          department?: string | null
          designation?: string | null
          phone?: string | null
          date_of_birth?: string | null
          date_of_join?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string
          avatar_url?: string | null
          role?: 'admin' | 'employee'
          department?: string | null
          designation?: string | null
          phone?: string | null
          date_of_birth?: string | null
          date_of_join?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey"
            columns: ["id"]
            referencedRelation: "users"
            referencedSource: "auth"
          }
        ]
      }
      holidays: {
        Row: {
          id: string
          name: string
          date: string
          type: string
          description: string | null
          is_active: boolean
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          date: string
          type?: string
          description?: string | null
          is_active?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          date?: string
          type?: string
          description?: string | null
          is_active?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "holidays_created_by_fkey"
            columns: ["created_by"]
            referencedRelation: "profiles"
            referencedSource: "public"
          }
        ]
      }
      work_schedule: {
        Row: {
          id: string
          day_of_week: number
          is_working: boolean
          start_time: string | null
          end_time: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          day_of_week: number
          is_working?: boolean
          start_time?: string | null
          end_time?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          day_of_week?: number
          is_working?: boolean
          start_time?: string | null
          end_time?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      date_overrides: {
        Row: {
          id: string
          date: string
          is_working: boolean
          reason: string | null
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          date: string
          is_working: boolean
          reason?: string | null
          created_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          date?: string
          is_working?: boolean
          reason?: string | null
          created_by?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "date_overrides_created_by_fkey"
            columns: ["created_by"]
            referencedRelation: "profiles"
            referencedSource: "public"
          }
        ]
      }
      leave_requests: {
        Row: {
          id: string
          user_id: string
          leave_type: 'casual' | 'sick' | 'earned' | 'maternity' | 'paternity' | 'unpaid' | 'other'
          start_date: string
          end_date: string
          days_count: number
          reason: string
          status: 'pending' | 'approved' | 'rejected' | 'cancelled'
          approved_by: string | null
          admin_remarks: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          leave_type: 'casual' | 'sick' | 'earned' | 'maternity' | 'paternity' | 'unpaid' | 'other'
          start_date: string
          end_date: string
          days_count: number
          reason: string
          status?: 'pending' | 'approved' | 'rejected' | 'cancelled'
          approved_by?: string | null
          admin_remarks?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          leave_type?: 'casual' | 'sick' | 'earned' | 'maternity' | 'paternity' | 'unpaid' | 'other'
          start_date?: string
          end_date?: string
          days_count?: number
          reason?: string
          status?: 'pending' | 'approved' | 'rejected' | 'cancelled'
          approved_by?: string | null
          admin_remarks?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "leave_requests_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "profiles"
            referencedSource: "public"
          },
          {
            foreignKeyName: "leave_requests_approved_by_fkey"
            columns: ["approved_by"]
            referencedRelation: "profiles"
            referencedSource: "public"
          }
        ]
      }
      leave_balances: {
        Row: {
          id: string
          user_id: string
          leave_type: 'casual' | 'sick' | 'earned' | 'maternity' | 'paternity' | 'unpaid' | 'other'
          total: number
          used: number
          remaining: number
          year: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          leave_type: 'casual' | 'sick' | 'earned' | 'maternity' | 'paternity' | 'unpaid' | 'other'
          total?: number
          used?: number
          year?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          leave_type?: 'casual' | 'sick' | 'earned' | 'maternity' | 'paternity' | 'unpaid' | 'other'
          total?: number
          used?: number
          year?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "leave_balances_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "profiles"
            referencedSource: "public"
          }
        ]
      }
      wfh_requests: {
        Row: {
          id: string
          user_id: string
          date: string
          reason: string
          status: 'pending' | 'approved' | 'rejected' | 'cancelled'
          approved_by: string | null
          admin_remarks: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date: string
          reason: string
          status?: 'pending' | 'approved' | 'rejected' | 'cancelled'
          approved_by?: string | null
          admin_remarks?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          date?: string
          reason?: string
          status?: 'pending' | 'approved' | 'rejected' | 'cancelled'
          approved_by?: string | null
          admin_remarks?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "wfh_requests_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "profiles"
            referencedSource: "public"
          },
          {
            foreignKeyName: "wfh_requests_approved_by_fkey"
            columns: ["approved_by"]
            referencedRelation: "profiles"
            referencedSource: "public"
          }
        ]
      }
      events: {
        Row: {
          id: string
          title: string
          description: string | null
          event_type: 'meeting' | 'training' | 'celebration' | 'team_outing' | 'company_wide' | 'other'
          start_date: string
          end_date: string
          location: string | null
          is_all_day: boolean
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          event_type?: 'meeting' | 'training' | 'celebration' | 'team_outing' | 'company_wide' | 'other'
          start_date: string
          end_date: string
          location?: string | null
          is_all_day?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          event_type?: 'meeting' | 'training' | 'celebration' | 'team_outing' | 'company_wide' | 'other'
          start_date?: string
          end_date?: string
          location?: string | null
          is_all_day?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_created_by_fkey"
            columns: ["created_by"]
            referencedRelation: "profiles"
            referencedSource: "public"
          }
        ]
      }
      announcements: {
        Row: {
          id: string
          title: string
          content: string
          priority: 'low' | 'normal' | 'high' | 'urgent'
          is_pinned: boolean
          published: boolean
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          content: string
          priority?: 'low' | 'normal' | 'high' | 'urgent'
          is_pinned?: boolean
          published?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          content?: string
          priority?: 'low' | 'normal' | 'high' | 'urgent'
          is_pinned?: boolean
          published?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcements_created_by_fkey"
            columns: ["created_by"]
            referencedRelation: "profiles"
            referencedSource: "public"
          }
        ]
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          type: 'leave_approved' | 'leave_rejected' | 'wfh_approved' | 'wfh_rejected' | 'new_holiday' | 'new_event' | 'new_announcement' | 'general'
          title: string
          message: string
          link: string | null
          is_read: boolean
          metadata: Json
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type: 'leave_approved' | 'leave_rejected' | 'wfh_approved' | 'wfh_rejected' | 'new_holiday' | 'new_event' | 'new_announcement' | 'general'
          title: string
          message: string
          link?: string | null
          is_read?: boolean
          metadata?: Json
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: 'leave_approved' | 'leave_rejected' | 'wfh_approved' | 'wfh_rejected' | 'new_holiday' | 'new_event' | 'new_announcement' | 'general'
          title?: string
          message?: string
          link?: string | null
          is_read?: boolean
          metadata?: Json
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "profiles"
            referencedSource: "public"
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: 'admin' | 'employee'
      leave_type: 'casual' | 'sick' | 'earned' | 'maternity' | 'paternity' | 'unpaid' | 'other'
      leave_status: 'pending' | 'approved' | 'rejected' | 'cancelled'
      wfh_status: 'pending' | 'approved' | 'rejected' | 'cancelled'
      event_type: 'meeting' | 'training' | 'celebration' | 'team_outing' | 'company_wide' | 'other'
      announcement_priority: 'low' | 'normal' | 'high' | 'urgent'
      notification_type: 'leave_approved' | 'leave_rejected' | 'wfh_approved' | 'wfh_rejected' | 'new_holiday' | 'new_event' | 'new_announcement' | 'general'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
