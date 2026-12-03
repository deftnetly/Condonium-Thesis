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
        Insert: {
          id: string;
          name: string;
          role?: 'admin' | 'customer';
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          role?: 'admin' | 'customer';
          created_at?: string;
        };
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
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
