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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      ambassador_codes: {
        Row: {
          active: boolean
          ambassador_email: string | null
          ambassador_name: string | null
          clicks: number
          code: string
          commission_pct: number
          created_at: string
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
          max_uses: number | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          ambassador_email?: string | null
          ambassador_name?: string | null
          clicks?: number
          code: string
          commission_pct?: number
          created_at?: string
          discount_type?: string
          discount_value: number
          expires_at?: string | null
          id?: string
          max_uses?: number | null
        }
        Update: {
          active?: boolean
          ambassador_email?: string | null
          ambassador_name?: string | null
          clicks?: number
          code?: string
          commission_pct?: number
          created_at?: string
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          max_uses?: number | null
        }
        Relationships: []
      }
      coupons: {
        Row: {
          active: boolean
          clicks: number
          code: string
          created_at: string
          expires_at: string | null
          id: string
          max_uses: number | null
          partner: string | null
          percent_off: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          clicks?: number
          code: string
          created_at?: string
          expires_at?: string | null
          id?: string
          max_uses?: number | null
          partner?: string | null
          percent_off: number
        }
        Update: {
          active?: boolean
          clicks?: number
          code?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          max_uses?: number | null
          partner?: string | null
          percent_off?: number
        }
        Relationships: []
      }
      free_spots: {
        Row: {
          created_at: string
          id: string
          spot_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          spot_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          spot_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "free_spots_spot_id_fkey"
            columns: ["spot_id"]
            isOneToOne: false
            referencedRelation: "spots"
            referencedColumns: ["id"]
          },
        ]
      }
      guest_spot_proposals: {
        Row: {
          country: string | null
          created_at: string
          departement: string | null
          description: string | null
          email: string
          id: string
          lat: number | null
          lng: number | null
          name: string
          region: string | null
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          created_at?: string
          departement?: string | null
          description?: string | null
          email: string
          id?: string
          lat?: number | null
          lng?: number | null
          name: string
          region?: string | null
          status?: string
          title: string
        }
        Update: {
          country?: string | null
          created_at?: string
          departement?: string | null
          description?: string | null
          email?: string
          id?: string
          lat?: number | null
          lng?: number | null
          name?: string
          region?: string | null
          status?: string
          title?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          access_granted_at: string | null
          ambassador_code_id: string | null
          ambassador_email: string | null
          ambassador_name: string | null
          amount: number
          base_amount: number | null
          commission: number
          commission_paid_at: string | null
          coupon_id: string | null
          created_at: string
          discount: number
          id: string
          kind: string
          method: string
          postal_code: string | null
          promo_code: string | null
          reference: string | null
          status: string
          territory_id: string | null
          user_id: string
          validated_at: string | null
        }
        ComputedFields: never
        Insert: {
          access_granted_at?: string | null
          ambassador_code_id?: string | null
          ambassador_email?: string | null
          ambassador_name?: string | null
          amount: number
          base_amount?: number | null
          commission?: number
          commission_paid_at?: string | null
          coupon_id?: string | null
          created_at?: string
          discount?: number
          id?: string
          kind: string
          method: string
          postal_code?: string | null
          promo_code?: string | null
          reference?: string | null
          status?: string
          territory_id?: string | null
          user_id: string
          validated_at?: string | null
        }
        Update: {
          access_granted_at?: string | null
          ambassador_code_id?: string | null
          ambassador_email?: string | null
          ambassador_name?: string | null
          amount?: number
          base_amount?: number | null
          commission?: number
          commission_paid_at?: string | null
          coupon_id?: string | null
          created_at?: string
          discount?: number
          id?: string
          kind?: string
          method?: string
          postal_code?: string | null
          promo_code?: string | null
          reference?: string | null
          status?: string
          territory_id?: string | null
          user_id?: string
          validated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_ambassador_code_id_fkey"
            columns: ["ambassador_code_id"]
            isOneToOne: false
            referencedRelation: "ambassador_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_coupon_id_fkey"
            columns: ["coupon_id"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_territory_id_fkey"
            columns: ["territory_id"]
            isOneToOne: false
            referencedRelation: "territories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          id: string
          lat: number | null
          lng: number | null
          postal_code: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id: string
          lat?: number | null
          lng?: number | null
          postal_code?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          lat?: number | null
          lng?: number | null
          postal_code?: string | null
        }
        Relationships: []
      }
      promo_codes: {
        Row: {
          active: boolean
          code: string
          created_at: string
          expires_at: string | null
          id: string
          label: string | null
          max_uses: number | null
          percent_off: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          expires_at?: string | null
          id?: string
          label?: string | null
          max_uses?: number | null
          percent_off: number
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          label?: string | null
          max_uses?: number | null
          percent_off?: number
        }
        Relationships: []
      }
      purchases: {
        Row: {
          amount: number
          created_at: string
          id: string
          method: string | null
          order_id: string | null
          status: string
          territory_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          id?: string
          method?: string | null
          order_id?: string | null
          status?: string
          territory_id: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          method?: string | null
          order_id?: string | null
          status?: string
          territory_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchases_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_territory_id_fkey"
            columns: ["territory_id"]
            isOneToOne: false
            referencedRelation: "territories"
            referencedColumns: ["id"]
          },
        ]
      }
      spot_suggestions: {
        Row: {
          access_tips: string | null
          country: string
          created_at: string
          departement: string | null
          description: string | null
          difficulty: number
          id: string
          lat: number
          lng: number
          photo_path: string | null
          region: string | null
          reviewed_at: string | null
          spot_id: string | null
          status: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_tips?: string | null
          country?: string
          created_at?: string
          departement?: string | null
          description?: string | null
          difficulty?: number
          id?: string
          lat: number
          lng: number
          photo_path?: string | null
          region?: string | null
          reviewed_at?: string | null
          spot_id?: string | null
          status?: string
          title: string
          user_id?: string
        }
        Update: {
          access_tips?: string | null
          country?: string
          created_at?: string
          departement?: string | null
          description?: string | null
          difficulty?: number
          id?: string
          lat?: number
          lng?: number
          photo_path?: string | null
          region?: string | null
          reviewed_at?: string | null
          spot_id?: string | null
          status?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "spot_suggestions_spot_id_fkey"
            columns: ["spot_id"]
            isOneToOne: false
            referencedRelation: "spots"
            referencedColumns: ["id"]
          },
        ]
      }
      spots: {
        Row: {
          access_tips: string | null
          country: string
          created_at: string
          departement: string | null
          description: string | null
          difficulty: number
          id: string
          lat: number
          lng: number
          photos: string[]
          region: string | null
          status: Database["public"]["Enums"]["spot_status"]
          title: string
        }
        ComputedFields: never
        Insert: {
          access_tips?: string | null
          country?: string
          created_at?: string
          departement?: string | null
          description?: string | null
          difficulty?: number
          id?: string
          lat: number
          lng: number
          photos?: string[]
          region?: string | null
          status?: Database["public"]["Enums"]["spot_status"]
          title: string
        }
        Update: {
          access_tips?: string | null
          country?: string
          created_at?: string
          departement?: string | null
          description?: string | null
          difficulty?: number
          id?: string
          lat?: number
          lng?: number
          photos?: string[]
          region?: string | null
          status?: Database["public"]["Enums"]["spot_status"]
          title?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          active_until: string
          created_at: string
          id: string
          lat: number
          lng: number
          method: string | null
          postal_code: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active_until: string
          created_at?: string
          id?: string
          lat: number
          lng: number
          method?: string | null
          postal_code: string
          user_id: string
        }
        Update: {
          active_until?: string
          created_at?: string
          id?: string
          lat?: number
          lng?: number
          method?: string | null
          postal_code?: string
          user_id?: string
        }
        Relationships: []
      }
      territories: {
        Row: {
          active: boolean
          code: string | null
          country: string
          created_at: string
          id: string
          kind: Database["public"]["Enums"]["territory_kind"]
          name: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code?: string | null
          country?: string
          created_at?: string
          id?: string
          kind: Database["public"]["Enums"]["territory_kind"]
          name: string
        }
        Update: {
          active?: boolean
          code?: string | null
          country?: string
          created_at?: string
          id?: string
          kind?: Database["public"]["Enums"]["territory_kind"]
          name?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      wallet_entries: {
        Row: {
          amount: number
          created_at: string
          id: string
          reason: string
          suggestion_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          reason: string
          suggestion_id?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          reason?: string
          suggestion_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_entries_suggestion_id_fkey"
            columns: ["suggestion_id"]
            isOneToOne: true
            referencedRelation: "spot_suggestions"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_delete_user: { Args: { _user_id: string }; Returns: undefined }
      approve_order: { Args: { _order_id: string }; Returns: undefined }
      can_view_spot: {
        Args: {
          _country: string
          _dep: string
          _lat: number
          _lng: number
          _region: string
        }
        Returns: boolean
      }
      check_promo: { Args: { _code: string }; Returns: number }
      coupon_click: { Args: { _code: string }; Returns: undefined }
      coupon_discount: { Args: { _code: string }; Returns: number }
      coupon_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          active: boolean
          clicks: number
          code: string
          created_at: string
          discount: number
          expires_at: string
          id: string
          max_uses: number
          orders_paid: number
          orders_pending: number
          orders_total: number
          partner: string
          percent_off: number
          revenue: number
        }[]
      }
      create_order: {
        Args: {
          _kind: string
          _method: string
          _promo: string
          _territory_id: string
        }
        Returns: string
      }
      gift_subscription: {
        Args: { _months: number; _user_id: string }
        Returns: undefined
      }
      grant_free_spots: { Args: { _user_id: string }; Returns: undefined }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      mark_commission_paid: {
        Args: { _ambassador_key: string }
        Returns: number
      }
      promo_apply: {
        Args: {
          _amount: number
          _commission_pct: number
          _type: string
          _value: number
        }
        Returns: {
          commission: number
          discount: number
          final_amount: number
        }[]
      }
      promo_click: { Args: { _code: string }; Returns: undefined }
      promo_lookup: {
        Args: { _code: string }
        Returns: {
          code: string
          discount_type: string
          discount_value: number
        }[]
      }
      promo_sales: {
        Args: Record<PropertyKey, never>
        Returns: {
          ambassador_code_id: string
          ambassador_email: string
          ambassador_key: string
          ambassador_name: string
          amount: number
          base_amount: number
          buyer_email: string
          commission: number
          commission_paid_at: string
          created_at: string
          discount: number
          id: string
          kind: string
          method: string
          promo_code: string
          status: string
          territory: string
        }[]
      }
      promo_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          active: boolean
          ambassador_email: string
          ambassador_name: string
          buyers: number
          clicks: number
          code: string
          commission_due: number
          commission_paid: number
          commission_pct: number
          created_at: string
          discount_type: string
          discount_value: number
          discounts: number
          expires_at: string
          id: string
          max_uses: number
          revenue: number
          sales_paid: number
          sales_pending: number
          uses: number
        }[]
      }
      promo_valid_id: { Args: { _code: string }; Returns: string }
      review_spot_suggestion: {
        Args: { _approve: boolean; _id: string; _photo_url?: string }
        Returns: undefined
      }
      territory_catalog: {
        Args: Record<PropertyKey, never>
        Returns: {
          closed_count: number
          code: string
          country: string
          id: string
          kind: string
          latest_spot_at: string
          name: string
          spot_count: number
          to_check_count: number
          verified_count: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
      spot_status: "verifie" | "a_verifier" | "ferme"
      territory_kind: "pays" | "region" | "departement"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin", "user"],
      spot_status: ["verifie", "a_verifier", "ferme"],
      territory_kind: ["pays", "region", "departement"],
    },
  },
} as const
