 
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      broadcast_messages: {
        Row: {
          active: boolean | null
          created_at: string | null
          created_by: string | null
          id: string
          message: string
        }
        Insert: {
          active?: boolean | null
          created_at?: string | null
          created_by?: string | null
          id?: string
          message: string
        }
        Update: {
          active?: boolean | null
          created_at?: string | null
          created_by?: string | null
          id?: string
          message?: string
        }
        Relationships: []
      }
      broker_clicks: {
        Row: {
          broker_name: string
          clicked_at: string | null
          id: string
          is_affiliate: boolean | null
          source_page: string | null
          user_id: string | null
        }
        Insert: {
          broker_name: string
          clicked_at?: string | null
          id?: string
          is_affiliate?: boolean | null
          source_page?: string | null
          user_id?: string | null
        }
        Update: {
          broker_name?: string
          clicked_at?: string | null
          id?: string
          is_affiliate?: boolean | null
          source_page?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "broker_clicks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_brokers: {
        Row: {
          id: string
          user_id: string
          broker_id: string
          saved_at: string
        }
        Insert: {
          id?: string
          user_id: string
          broker_id: string
          saved_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          broker_id?: string
          saved_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_brokers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      email_logs: {
        Row: {
          created_at: string | null
          email: string
          id: string
          status: string | null
          type: string
        }
        Insert: {
          created_at?: string | null
          email: string
          id?: string
          status?: string | null
          type: string
        }
        Update: {
          created_at?: string | null
          email?: string
          id?: string
          status?: string | null
          type?: string
        }
        Relationships: []
      }
      lesson_progress: {
        Row: {
          completed: boolean | null
          completed_at: string | null
          created_at: string | null
          id: string
          lesson_id: string
          quiz_attempts: number | null
          quiz_completed: boolean | null
          quiz_score: number | null
          user_id: string
        }
        Insert: {
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string | null
          id?: string
          lesson_id: string
          quiz_attempts?: number | null
          quiz_completed?: boolean | null
          quiz_score?: number | null
          user_id: string
        }
        Update: {
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string | null
          id?: string
          lesson_id?: string
          quiz_attempts?: number | null
          quiz_completed?: boolean | null
          quiz_score?: number | null
          user_id?: string
        }
        Relationships: []
      }
      notification_tokens: {
        Row: {
          auth: string
          created_at: string | null
          endpoint: string
          id: string
          p256dh: string
          user_id: string
        }
        Insert: {
          auth: string
          created_at?: string | null
          endpoint: string
          id?: string
          p256dh: string
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string | null
          endpoint?: string
          id?: string
          p256dh?: string
          user_id?: string
        }
        Relationships: []
      }
      pansy_analysis_logs: {
        Row: {
          created_at: string | null
          error_message: string | null
          id: string
          success: boolean | null
          ticker: string
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          error_message?: string | null
          id?: string
          success?: boolean | null
          ticker: string
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          error_message?: string | null
          id?: string
          success?: boolean | null
          ticker?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pansy_analysis_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      price_alerts: {
        Row: {
          alert_type: string
          created_at: string | null
          enabled: boolean | null
          id: string
          last_triggered_at: string | null
          threshold: number
          ticker: string
          user_id: string
        }
        Insert: {
          alert_type: string
          created_at?: string | null
          enabled?: boolean | null
          id?: string
          last_triggered_at?: string | null
          threshold: number
          ticker: string
          user_id: string
        }
        Update: {
          alert_type?: string
          created_at?: string | null
          enabled?: boolean | null
          id?: string
          last_triggered_at?: string | null
          threshold?: number
          ticker?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bookmarked_lessons: string[] | null
          created_at: string | null
          current_age: number | null
          current_period_end: string | null
          email: string | null
          entitlement_source: string | null
          experience_level: string | null
          full_name: string | null
          google_play_acknowledged: boolean | null
          google_play_base_plan_id: string | null
          google_play_product_id: string | null
          google_play_purchase_token: string | null
          id: string
          investment_goals: string[] | null
          is_pro: boolean | null
          is_review_account: boolean
          last_verification_time: string | null
          notifications_enabled: boolean
          onboarding_complete: boolean
          risk_tolerance: string | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          subscription_status: string | null
          trial_ends_at: string | null
          challenge_name: string | null
          updated_at: string | null
          verification_code: string | null
          verification_sent_at: string | null
          email_verified: boolean | null
          referral_code: string | null
          referred_by: string | null
          referral_reward_days: number | null
        }
        Insert: {
          avatar_url?: string | null
          bookmarked_lessons?: string[] | null
          created_at?: string | null
          current_age?: number | null
          current_period_end?: string | null
          email?: string | null
          entitlement_source?: string | null
          experience_level?: string | null
          full_name?: string | null
          google_play_acknowledged?: boolean | null
          google_play_base_plan_id?: string | null
          google_play_product_id?: string | null
          google_play_purchase_token?: string | null
          id: string
          investment_goals?: string[] | null
          is_pro?: boolean | null
          is_review_account?: boolean
          last_verification_time?: string | null
          notifications_enabled?: boolean
          onboarding_complete?: boolean
          risk_tolerance?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_status?: string | null
          trial_ends_at?: string | null
          challenge_name?: string | null
          updated_at?: string | null
          verification_code?: string | null
          verification_sent_at?: string | null
          email_verified?: boolean | null
          referral_code?: string | null
          referred_by?: string | null
          referral_reward_days?: number | null
        }
        Update: {
          avatar_url?: string | null
          bookmarked_lessons?: string[] | null
          created_at?: string | null
          current_age?: number | null
          current_period_end?: string | null
          email?: string | null
          entitlement_source?: string | null
          experience_level?: string | null
          full_name?: string | null
          google_play_acknowledged?: boolean | null
          google_play_base_plan_id?: string | null
          google_play_product_id?: string | null
          google_play_purchase_token?: string | null
          id?: string
          investment_goals?: string[] | null
          is_pro?: boolean | null
          is_review_account?: boolean
          last_verification_time?: string | null
          notifications_enabled?: boolean
          onboarding_complete?: boolean
          risk_tolerance?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_status?: string | null
          trial_ends_at?: string | null
          challenge_name?: string | null
          updated_at?: string | null
          verification_code?: string | null
          verification_sent_at?: string | null
          email_verified?: boolean | null
          referral_code?: string | null
          referred_by?: string | null
          referral_reward_days?: number | null
        }
        Relationships: []
      }
      referrals: {
        Row: {
          id: string
          referrer_id: string
          referred_id: string
          referral_code: string
          reward_applied: boolean
          created_at: string
        }
        Insert: {
          id?: string
          referrer_id: string
          referred_id: string
          referral_code: string
          reward_applied?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          referrer_id?: string
          referred_id?: string
          referral_code?: string
          reward_applied?: boolean
          created_at?: string
        }
        Relationships: []
      }
      savings_goals: {
        Row: {
          category: string
          completed: boolean | null
          created_at: string | null
          current_amount: number
          deadline: string | null
          id: string
          target_amount: number
          title: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          category: string
          completed?: boolean | null
          created_at?: string | null
          current_amount?: number
          deadline?: string | null
          id?: string
          target_amount: number
          title: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          category?: string
          completed?: boolean | null
          created_at?: string | null
          current_amount?: number
          deadline?: string | null
          id?: string
          target_amount?: number
          title?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          created_at: string | null
          end_date: string | null
          id: string
          payment_method: string | null
          paypal_subscription_id: string | null
          plan: string
          start_date: string | null
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          end_date?: string | null
          id?: string
          payment_method?: string | null
          paypal_subscription_id?: string | null
          plan: string
          start_date?: string | null
          status: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          end_date?: string | null
          id?: string
          payment_method?: string | null
          paypal_subscription_id?: string | null
          plan?: string
          start_date?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          avatar_url: string | null
          bookmarked_lessons: string[] | null
          created_at: string | null
          current_age: number | null
          email: string
          experience_level: string | null
          full_name: string | null
          id: string
          investment_goals: string[] | null
          join_date: string | null
          last_active: string | null
          monthly_contribution: number | null
          plan_type: string | null
          retirement_age: number | null
          risk_tolerance: string | null
          time_horizon: string | null
        }
        Insert: {
          avatar_url?: string | null
          bookmarked_lessons?: string[] | null
          created_at?: string | null
          current_age?: number | null
          email: string
          experience_level?: string | null
          full_name?: string | null
          id: string
          investment_goals?: string[] | null
          join_date?: string | null
          last_active?: string | null
          monthly_contribution?: number | null
          plan_type?: string | null
          retirement_age?: number | null
          risk_tolerance?: string | null
          time_horizon?: string | null
        }
        Update: {
          avatar_url?: string | null
          bookmarked_lessons?: string[] | null
          created_at?: string | null
          current_age?: number | null
          email?: string
          experience_level?: string | null
          full_name?: string | null
          id?: string
          investment_goals?: string[] | null
          join_date?: string | null
          last_active?: string | null
          monthly_contribution?: number | null
          plan_type?: string | null
          retirement_age?: number | null
          risk_tolerance?: string | null
          time_horizon?: string | null
        }
        Relationships: []
      }
      watchlist: {
        Row: {
          added_at: string | null
          asset_type: string
          id: string
          ticker: string
          user_id: string
        }
        Insert: {
          added_at?: string | null
          asset_type: string
          id?: string
          ticker: string
          user_id: string
        }
        Update: {
          added_at?: string | null
          asset_type?: string
          id?: string
          ticker?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "watchlist_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      scanner_alerts: {
        Row: {
          id: string
          user_id: string | null
          symbol: string
          strategy: string
          signal_state: string
          score: number
          price: number | null
          change_pct: number | null
          entry_zone: string | null
          stop_level: string | null
          target: string | null
          reason: string | null
          read: boolean
          created_at: string | null
        }
        Insert: {
          id?: string
          user_id?: string | null
          symbol: string
          strategy: string
          signal_state: string
          score?: number
          price?: number | null
          change_pct?: number | null
          entry_zone?: string | null
          stop_level?: string | null
          target?: string | null
          reason?: string | null
          read?: boolean
          created_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string | null
          symbol?: string
          strategy?: string
          signal_state?: string
          score?: number
          price?: number | null
          change_pct?: number | null
          entry_zone?: string | null
          stop_level?: string | null
          target?: string | null
          reason?: string | null
          read?: boolean
          created_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
