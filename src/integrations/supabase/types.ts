
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      places: {
        Row: { created_at: string; name: string; slug: string }
        Insert: { created_at?: string; name: string; slug: string }
        Update: { created_at?: string; name?: string; slug?: string }
        Relationships: []
      }
      posts: {
        Row: {
          body: Json
          cover: Json | null
          created_at: string
          date: string
          excerpt: string | null
          featured: boolean
          format: string
          place: string | null
          primary_space: string | null
          published_at: string | null
          reading_time: number
          related: string[]
          slug: string
          spaces: string[]
          status: string
          tags: string[]
          thumbnail: Json | null
          title: string
          topic: string | null
          topics: string[]
          updated_at: string
        }
        Insert: {
          body?: Json
          cover?: Json | null
          created_at?: string
          date?: string
          excerpt?: string | null
          featured?: boolean
          format?: string
          place?: string | null
          primary_space?: string | null
          published_at?: string | null
          reading_time?: number
          related?: string[]
          slug: string
          spaces?: string[]
          status?: string
          tags?: string[]
          thumbnail?: Json | null
          title: string
          topic?: string | null
          topics?: string[]
          updated_at?: string
        }
        Update: {
          body?: Json
          cover?: Json | null
          created_at?: string
          date?: string
          excerpt?: string | null
          featured?: boolean
          format?: string
          place?: string | null
          primary_space?: string | null
          published_at?: string | null
          reading_time?: number
          related?: string[]
          slug?: string
          spaces?: string[]
          status?: string
          tags?: string[]
          thumbnail?: Json | null
          title?: string
          topic?: string | null
          topics?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      post_series: {
        Row: { created_at: string; post_slug: string; series_slug: string; sort_order: number }
        Insert: { created_at?: string; post_slug: string; series_slug: string; sort_order?: number }
        Update: { created_at?: string; post_slug?: string; series_slug?: string; sort_order?: number }
        Relationships: []
      }
      profiles: {
        Row: { created_at: string; display_name: string | null; email: string | null; id: string; updated_at: string }
        Insert: { created_at?: string; display_name?: string | null; email?: string | null; id: string; updated_at?: string }
        Update: { created_at?: string; display_name?: string | null; email?: string | null; id?: string; updated_at?: string }
        Relationships: []
      }
      series: {
        Row: { created_at: string; description: string | null; name: string; slug: string; thumbnail: Json | null; updated_at: string }
        Insert: { created_at?: string; description?: string | null; name: string; slug: string; thumbnail?: Json | null; updated_at?: string }
        Update: { created_at?: string; description?: string | null; name?: string; slug?: string; thumbnail?: Json | null; updated_at?: string }
        Relationships: []
      }
      spaces: {
        Row: { cover: string | null; created_at: string; description: string | null; name: string; slug: string; updated_at: string }
        Insert: { cover?: string | null; created_at?: string; description?: string | null; name: string; slug: string; updated_at?: string }
        Update: { cover?: string | null; created_at?: string; description?: string | null; name?: string; slug?: string; updated_at?: string }
        Relationships: []
      }
      tags: {
        Row: { created_at: string; name: string; slug: string }
        Insert: { created_at?: string; name: string; slug: string }
        Update: { created_at?: string; name?: string; slug?: string }
        Relationships: []
      }
      topics: {
        Row: { cover: string | null; created_at: string; description: string | null; name: string; slug: string; space_slug: string; updated_at: string }
        Insert: { cover?: string | null; created_at?: string; description?: string | null; name: string; slug: string; space_slug: string; updated_at?: string }
        Update: { cover?: string | null; created_at?: string; description?: string | null; name?: string; slug?: string; space_slug?: string; updated_at?: string }
        Relationships: [
          {
            foreignKeyName: "topics_space_slug_fkey"
            columns: ["space_slug"]
            isOneToOne: false
            referencedRelation: "spaces"
            referencedColumns: ["slug"]
          },
        ]
      }
      user_roles: {
        Row: { created_at: string; role: Database["public"]["Enums"]["app_role"]; user_id: string }
        Insert: { created_at?: string; role: Database["public"]["Enums"]["app_role"]; user_id: string }
        Update: { created_at?: string; role?: Database["public"]["Enums"]["app_role"]; user_id?: string }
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
      app_role: "admin" | "editor"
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
    Enums: {
      app_role: ["admin", "editor"],
    },
  },
} as const
