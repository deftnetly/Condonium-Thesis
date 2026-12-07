export type TowerSuggestionField = 'address' | 'floors' | 'units' | 'occupied_units';
export type TowerSuggestionStatus = 'pending' | 'approved' | 'rejected';

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          name: string;
          role: 'admin' | 'customer';
          created_at: string;
        };
        Insert: never;
        Update: {
          name?: string;
        };
        Relationships: [];
      };
      tower_catalog: {
        Row: {
          id: number;
          name: string;
          region: string;
          address: string;
          floors: number;
          units: number | null;
          occupancy: number;
          year: number;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      towers: {
        Row: {
          id: string;
          name: string;
          region: string;
          address: string;
          floors: number;
          units: number;
          occupied_units: number | null;
          year_built: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          region: string;
          address: string;
          floors: number;
          units: number;
          occupied_units: number | null;
          year_built: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          region?: string;
          address?: string;
          floors?: number;
          units?: number;
          occupied_units?: number | null;
          year_built?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      tower_suggestions: {
        Row: {
          id: string;
          tower_id: string | null;
          submitted_by: string | null;
          tower_name: string;
          data_year: number;
          field: TowerSuggestionField;
          original_value: string | null;
          proposed_value: string;
          reason: string;
          source_url: string | null;
          status: TowerSuggestionStatus;
          review_note: string | null;
          reviewed_by: string | null;
          created_at: string;
          reviewed_at: string | null;
        };
        Insert: never;
        Update: never;
        Relationships: [
          {
            foreignKeyName: 'tower_suggestions_submitted_by_fkey';
            columns: ['submitted_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      yearly_region_stats: {
        Row: {
          id: string;
          year: number;
          region: string;
          population: number;
          occupancy_rate: number;
          towers: number;
        };
        Insert: {
          id?: string;
          year: number;
          region: string;
          population: number;
          occupancy_rate: number;
          towers: number;
        };
        Update: {
          id?: string;
          year?: number;
          region?: string;
          population?: number;
          occupancy_rate?: number;
          towers?: number;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      admin_list_users: {
        Args: never;
        Returns: (Database['public']['Tables']['profiles']['Row'] & {
          email: string | null;
        })[];
      };
      submit_tower_suggestion: {
        Args: {
          p_tower_id: string;
          p_data_year: number;
          p_field: TowerSuggestionField;
          p_original_value: string | null;
          p_proposed_value: string;
          p_reason: string;
          p_source_url: string | null;
        };
        Returns: string;
      };
      review_tower_suggestion: {
        Args: {
          p_suggestion_id: string;
          p_decision: Exclude<TowerSuggestionStatus, 'pending'>;
          p_note: string | null;
        };
        Returns: undefined;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
