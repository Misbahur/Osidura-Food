import type { Outlet } from "@/lib/data/menu";

type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];
type LocalizedJson = { id: string; en: string };
type CategoryRow = {
  id: string;
  name: LocalizedJson;
  description: LocalizedJson;
  icon: string;
  active: boolean;
  sort_order: number;
};
type ProductRow = {
  id: string;
  slug: string;
  category_id: string;
  name: LocalizedJson;
  description: LocalizedJson;
  price: number;
  promo_price: number | null;
  image: string;
  available: boolean;
  tags: string[];
};
type DiscountRow = {
  id: string;
  scope: "product" | "category" | "all";
  target_id: string | null;
  discount_type: "percentage" | "amount";
  value: number;
  active: boolean;
  created_at: string;
};
type ProductLikeRow = {
  product_id: string;
  user_id: string;
  created_at: string;
};
type CustomerProfileRow = {
  user_id: string;
  full_name: string;
  phone: string;
  contact_email: string | null;
  created_at: string;
  updated_at: string;
};
type SiteSettingsRow = {
  id: number;
  name: string;
  tagline: Outlet["tagline"];
  address: string;
  city: string;
  whatsapp: string;
  instagram: string;
  maps_url: string;
  open_hours: Json;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      admin_users: {
        Row: { user_id: string; email: string; created_at: string };
        Insert: { user_id: string; email: string; created_at?: string };
        Update: { user_id?: string; email?: string; created_at?: string };
        Relationships: [];
      };
      customer_profiles: {
        Row: CustomerProfileRow;
        Insert: Pick<CustomerProfileRow, "user_id" | "full_name" | "phone"> & {
          contact_email?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Omit<CustomerProfileRow, "user_id" | "created_at">>;
        Relationships: [];
      };
      categories: {
        Row: CategoryRow;
        Insert: Omit<CategoryRow, "active" | "sort_order"> & {
          active?: boolean;
          sort_order?: number;
        };
        Update: Partial<Omit<CategoryRow, "id">>;
        Relationships: [];
      };
      products: {
        Row: ProductRow;
        Insert: ProductRow;
        Update: Partial<Omit<ProductRow, "id">>;
        Relationships: [];
      };
      discounts: {
        Row: DiscountRow;
        Insert: Omit<DiscountRow, "created_at"> & {
          created_at?: string;
        };
        Update: Partial<Omit<DiscountRow, "id" | "created_at">>;
        Relationships: [];
      };
      product_likes: {
        Row: ProductLikeRow;
        Insert: Pick<ProductLikeRow, "product_id" | "user_id"> & {
          created_at?: string;
        };
        Update: Partial<ProductLikeRow>;
        Relationships: [];
      };
      site_settings: {
        Row: SiteSettingsRow;
        Insert: Omit<SiteSettingsRow, "updated_at"> & { updated_at?: string };
        Update: Partial<Omit<SiteSettingsRow, "updated_at">>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      is_admin: { Args: never; Returns: boolean };
      get_product_like_counts: {
        Args: never;
        Returns: { product_id: string; like_count: number }[];
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
