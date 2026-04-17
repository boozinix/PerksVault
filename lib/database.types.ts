export interface Database {
  public: {
    Tables: {
      cards: {
        Row: {
          id: string;
          name: string;
          issuer: string;
          network: string | null;
          annual_fee: number | null;
          source_url: string | null;
          last_scraped_at: string | null;
          scrape_frequency: string;
          gradient_key: string;
          image_path: string | null;
          bank_logo_path: string | null;
          card_type: string;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['cards']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['cards']['Insert']>;
      };
      benefits: {
        Row: {
          id: string;
          card_id: string;
          title: string;
          description: string | null;
          value: number | null;
          frequency: string;
          reset_logic: string;
          reset_month: number | null;
          period_years: number;
          reminder_default_days: number;
          category: string | null;
          is_active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['benefits']['Row'], 'id' | 'created_at' | 'updated_at'> & {
          id?: string;
        };
        Update: Partial<Database['public']['Tables']['benefits']['Insert']>;
      };
      user_cards: {
        Row: {
          id: string;
          user_id: string;
          card_id: string;
          last_four: string | null;
          application_date: string;
          nickname: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['user_cards']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['user_cards']['Insert']>;
      };
      reminders: {
        Row: {
          id: string;
          user_id: string;
          user_card_id: string;
          benefit_id: string;
          period_label: string | null;
          period_start: string | null;
          period_end: string | null;
          remind_at: string | null;
          status: string;
          snoozed_until: string | null;
          amount_used: number;
          notifications_enabled: boolean;
          remind_via_email: boolean;
          remind_via_push: boolean;
          remind_via_ics: boolean;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['reminders']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['reminders']['Insert']>;
      };
    };
  };
}

export type Card = Database['public']['Tables']['cards']['Row'];
export type Benefit = Database['public']['Tables']['benefits']['Row'];
export type UserCard = Database['public']['Tables']['user_cards']['Row'];
export type Reminder = Database['public']['Tables']['reminders']['Row'];
