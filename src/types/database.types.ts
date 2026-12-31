/**
 * Supabase database types for NORTHSTAR.
 *
 * Hand-authored to match supabase/migrations/*.sql exactly so the app is fully
 * typed before the live database exists. Once your Supabase project has the
 * migrations applied, regenerate this from the real schema to stay in sync:
 *
 *   npm run db:types
 *   (supabase gen types typescript --local > src/types/database.types.ts)
 */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Timestamps = { created_at: string; updated_at: string };

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          avatar_url: string | null;
          timezone: string;
          preferences: Json;
        } & Timestamps;
        Insert: {
          id: string;
          display_name?: string | null;
          avatar_url?: string | null;
          timezone?: string;
          preferences?: Json;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
        Relationships: [];
      };
      tasks: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          notes: string | null;
          status: 'todo' | 'in_progress' | 'done' | 'cancelled';
          priority: 'none' | 'low' | 'medium' | 'high' | 'urgent';
          due_at: string | null;
          completed_at: string | null;
          recurrence: Json | null;
          area: string | null;
          sort_order: number;
          goal_id: string | null;
          milestone_id: string | null;
          assignment_id: string | null;
        } & Timestamps;
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          notes?: string | null;
          status?: 'todo' | 'in_progress' | 'done' | 'cancelled';
          priority?: 'none' | 'low' | 'medium' | 'high' | 'urgent';
          due_at?: string | null;
          completed_at?: string | null;
          recurrence?: Json | null;
          area?: string | null;
          sort_order?: number;
          goal_id?: string | null;
          milestone_id?: string | null;
          assignment_id?: string | null;
        };
        Update: Partial<Database['public']['Tables']['tasks']['Insert']>;
        Relationships: [];
      };
      events: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          start_at: string;
          end_at: string | null;
          all_day: boolean;
          location: string | null;
          recurrence: Json | null;
        } & Timestamps;
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          start_at: string;
          end_at?: string | null;
          all_day?: boolean;
          location?: string | null;
          recurrence?: Json | null;
        };
        Update: Partial<Database['public']['Tables']['events']['Insert']>;
        Relationships: [];
      };
      notes: {
        Row: {
          id: string;
          user_id: string;
          title: string | null;
          content: string | null;
          tags: string[];
        } & Timestamps;
        Insert: {
          id?: string;
          user_id: string;
          title?: string | null;
          content?: string | null;
          tags?: string[];
        };
        Update: Partial<Database['public']['Tables']['notes']['Insert']>;
        Relationships: [];
      };
      courses: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          code: string | null;
          term: string | null;
          credits: number | null;
          schedule: Json | null;
          color: string | null;
        } & Timestamps;
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          code?: string | null;
          term?: string | null;
          credits?: number | null;
          schedule?: Json | null;
          color?: string | null;
        };
        Update: Partial<Database['public']['Tables']['courses']['Insert']>;
        Relationships: [];
      };
      assignments: {
        Row: {
          id: string;
          user_id: string;
          course_id: string;
          title: string;
          type: 'homework' | 'project' | 'quiz' | 'exam' | 'paper' | 'other';
          due_at: string | null;
          weight: number | null;
          status: 'todo' | 'in_progress' | 'submitted' | 'graded';
          grade_received: number | null;
          grade_max: number | null;
        } & Timestamps;
        Insert: {
          id?: string;
          user_id: string;
          course_id: string;
          title: string;
          type?: 'homework' | 'project' | 'quiz' | 'exam' | 'paper' | 'other';
          due_at?: string | null;
          weight?: number | null;
          status?: 'todo' | 'in_progress' | 'submitted' | 'graded';
          grade_received?: number | null;
          grade_max?: number | null;
        };
        Update: Partial<Database['public']['Tables']['assignments']['Insert']>;
        Relationships: [];
      };
      study_sessions: {
        Row: {
          id: string;
          user_id: string;
          course_id: string | null;
          started_at: string;
          ended_at: string | null;
          duration_min: number | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          course_id?: string | null;
          started_at: string;
          ended_at?: string | null;
          duration_min?: number | null;
          notes?: string | null;
        };
        Update: Partial<Database['public']['Tables']['study_sessions']['Insert']>;
        Relationships: [];
      };
      goals: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          category: string | null;
          target_date: string | null;
          metric_label: string | null;
          metric_target: number | null;
          metric_current: number;
          status: 'active' | 'paused' | 'done' | 'abandoned';
          progress: number;
          color: string | null;
        } & Timestamps;
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          category?: string | null;
          target_date?: string | null;
          metric_label?: string | null;
          metric_target?: number | null;
          metric_current?: number;
          status?: 'active' | 'paused' | 'done' | 'abandoned';
          progress?: number;
          color?: string | null;
        };
        Update: Partial<Database['public']['Tables']['goals']['Insert']>;
        Relationships: [];
      };
      goal_milestones: {
        Row: {
          id: string;
          user_id: string;
          goal_id: string;
          title: string;
          done: boolean;
          due_date: string | null;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          goal_id: string;
          title: string;
          done?: boolean;
          due_date?: string | null;
          sort_order?: number;
        };
        Update: Partial<Database['public']['Tables']['goal_milestones']['Insert']>;
        Relationships: [];
      };
      habits: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          cadence: Json;
          color: string | null;
          icon: string | null;
          archived: boolean;
        } & Timestamps;
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          cadence?: Json;
          color?: string | null;
          icon?: string | null;
          archived?: boolean;
        };
        Update: Partial<Database['public']['Tables']['habits']['Insert']>;
        Relationships: [];
      };
      habit_logs: {
        Row: {
          id: string;
          user_id: string;
          habit_id: string;
          date: string;
          value: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          habit_id: string;
          date: string;
          value?: number;
        };
        Update: Partial<Database['public']['Tables']['habit_logs']['Insert']>;
        Relationships: [];
      };
      accounts: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          type: 'cash' | 'checking' | 'savings' | 'credit' | 'investment';
          currency: string;
          opening_balance: number;
        } & Timestamps;
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          type?: 'cash' | 'checking' | 'savings' | 'credit' | 'investment';
          currency?: string;
          opening_balance?: number;
        };
        Update: Partial<Database['public']['Tables']['accounts']['Insert']>;
        Relationships: [];
      };
      transactions: {
        Row: {
          id: string;
          user_id: string;
          account_id: string | null;
          type: 'income' | 'expense' | 'transfer';
          amount: number;
          currency: string;
          category: string | null;
          occurred_on: string;
          note: string | null;
        } & Timestamps;
        Insert: {
          id?: string;
          user_id: string;
          account_id?: string | null;
          type?: 'income' | 'expense' | 'transfer';
          amount: number;
          currency?: string;
          category?: string | null;
          occurred_on?: string;
          note?: string | null;
        };
        Update: Partial<Database['public']['Tables']['transactions']['Insert']>;
        Relationships: [];
      };
      budgets: {
        Row: {
          id: string;
          user_id: string;
          category: string;
          month: string;
          limit_amount: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          category: string;
          month: string;
          limit_amount: number;
        };
        Update: Partial<Database['public']['Tables']['budgets']['Insert']>;
        Relationships: [];
      };
      holdings: {
        Row: {
          id: string;
          user_id: string;
          account_id: string | null;
          label: string;
          quantity: number | null;
          value_amount: number;
          as_of: string;
        } & Timestamps;
        Insert: {
          id?: string;
          user_id: string;
          account_id?: string | null;
          label: string;
          quantity?: number | null;
          value_amount?: number;
          as_of?: string;
        };
        Update: Partial<Database['public']['Tables']['holdings']['Insert']>;
        Relationships: [];
      };
      workouts: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          performed_at: string;
          duration_min: number | null;
          intensity: 'low' | 'medium' | 'high' | null;
          notes: string | null;
        } & Timestamps;
        Insert: {
          id?: string;
          user_id: string;
          type: string;
          performed_at?: string;
          duration_min?: number | null;
          intensity?: 'low' | 'medium' | 'high' | null;
          notes?: string | null;
        };
        Update: Partial<Database['public']['Tables']['workouts']['Insert']>;
        Relationships: [];
      };
      workout_exercises: {
        Row: {
          id: string;
          user_id: string;
          workout_id: string;
          name: string;
          sets: number | null;
          reps: number | null;
          weight: number | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          workout_id: string;
          name: string;
          sets?: number | null;
          reps?: number | null;
          weight?: number | null;
        };
        Update: Partial<Database['public']['Tables']['workout_exercises']['Insert']>;
        Relationships: [];
      };
      nutrition_logs: {
        Row: {
          id: string;
          user_id: string;
          logged_at: string;
          meal: 'breakfast' | 'lunch' | 'dinner' | 'snack' | null;
          description: string | null;
          calories: number | null;
          protein_g: number | null;
          carbs_g: number | null;
          fat_g: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          logged_at?: string;
          meal?: 'breakfast' | 'lunch' | 'dinner' | 'snack' | null;
          description?: string | null;
          calories?: number | null;
          protein_g?: number | null;
          carbs_g?: number | null;
          fat_g?: number | null;
        };
        Update: Partial<Database['public']['Tables']['nutrition_logs']['Insert']>;
        Relationships: [];
      };
      wellness_metrics: {
        Row: {
          id: string;
          user_id: string;
          metric: 'weight' | 'sleep_hours' | 'water_ml' | 'mood' | 'steps';
          value: number;
          recorded_on: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          metric: 'weight' | 'sleep_hours' | 'water_ml' | 'mood' | 'steps';
          value: number;
          recorded_on?: string;
        };
        Update: Partial<Database['public']['Tables']['wellness_metrics']['Insert']>;
        Relationships: [];
      };
      journal_entries: {
        Row: {
          id: string;
          user_id: string;
          entry_date: string;
          title: string | null;
          content: string | null;
          mood: number | null;
          tags: string[];
        } & Timestamps;
        Insert: {
          id?: string;
          user_id: string;
          entry_date?: string;
          title?: string | null;
          content?: string | null;
          mood?: number | null;
          tags?: string[];
        };
        Update: Partial<Database['public']['Tables']['journal_entries']['Insert']>;
        Relationships: [];
      };
      applications: {
        Row: {
          id: string;
          user_id: string;
          company: string;
          role: string | null;
          stage:
            | 'saved'
            | 'applied'
            | 'screen'
            | 'interview'
            | 'offer'
            | 'rejected'
            | 'accepted';
          applied_on: string | null;
          link: string | null;
          notes: string | null;
          sort_order: number;
        } & Timestamps;
        Insert: {
          id?: string;
          user_id: string;
          company: string;
          role?: string | null;
          stage?:
            | 'saved'
            | 'applied'
            | 'screen'
            | 'interview'
            | 'offer'
            | 'rejected'
            | 'accepted';
          applied_on?: string | null;
          link?: string | null;
          notes?: string | null;
          sort_order?: number;
        };
        Update: Partial<Database['public']['Tables']['applications']['Insert']>;
        Relationships: [];
      };
      projects: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          tech: string[];
          status: 'idea' | 'building' | 'shipped' | 'archived';
          repo_url: string | null;
          live_url: string | null;
          goal_id: string | null;
        } & Timestamps;
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          tech?: string[];
          status?: 'idea' | 'building' | 'shipped' | 'archived';
          repo_url?: string | null;
          live_url?: string | null;
          goal_id?: string | null;
        };
        Update: Partial<Database['public']['Tables']['projects']['Insert']>;
        Relationships: [];
      };
      skills: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          level: number;
          target_level: number | null;
          category: string | null;
        } & Timestamps;
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          level?: number;
          target_level?: number | null;
          category?: string | null;
        };
        Update: Partial<Database['public']['Tables']['skills']['Insert']>;
        Relationships: [];
      };
      ai_conversations: {
        Row: {
          id: string;
          user_id: string;
          title: string | null;
        } & Timestamps;
        Insert: { id?: string; user_id: string; title?: string | null };
        Update: Partial<Database['public']['Tables']['ai_conversations']['Insert']>;
        Relationships: [];
      };
      ai_messages: {
        Row: {
          id: string;
          user_id: string;
          conversation_id: string;
          role: 'user' | 'assistant' | 'system';
          content: string;
          token_count: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          conversation_id: string;
          role: 'user' | 'assistant' | 'system';
          content: string;
          token_count?: number | null;
        };
        Update: Partial<Database['public']['Tables']['ai_messages']['Insert']>;
        Relationships: [];
      };
      ai_insights: {
        Row: {
          id: string;
          user_id: string;
          kind: string;
          content: string;
          generated_for: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          kind?: string;
          content: string;
          generated_for?: string;
        };
        Update: Partial<Database['public']['Tables']['ai_insights']['Insert']>;
        Relationships: [];
      };
    };
    Views: {
      planner_items: {
        Row: {
          id: string;
          user_id: string;
          kind: string;
          title: string;
          when_at: string | null;
          status: string | null;
          priority: string | null;
          course_id: string | null;
        };
        Relationships: [];
      };
      habit_stats: {
        Row: {
          habit_id: string;
          user_id: string;
          name: string;
          color: string | null;
          icon: string | null;
          current_streak: number;
          last_30_count: number;
        };
        Relationships: [];
      };
      dashboard_today: {
        Row: {
          user_id: string;
          tasks_due_today: number;
          tasks_overdue: number;
          events_next7: number;
          habits_total: number;
          habits_done_today: number;
          goals_active: number;
        };
        Relationships: [];
      };
      monthly_spending: {
        Row: {
          user_id: string;
          month: string;
          category: string | null;
          spent: number | null;
          earned: number | null;
        };
        Relationships: [];
      };
      course_grades: {
        Row: {
          course_id: string;
          user_id: string;
          name: string;
          credits: number | null;
          grade_pct: number | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      search_all: {
        Args: { q: string };
        Returns: {
          kind: string;
          id: string;
          title: string;
          subtitle: string | null;
        }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

/** Convenience helpers for feature code. */
export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];
export type InsertDto<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert'];
export type UpdateDto<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update'];
export type Views<T extends keyof Database['public']['Views']> =
  Database['public']['Views'][T]['Row'];
