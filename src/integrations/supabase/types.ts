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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      ads_report_caches: {
        Row: {
          fetched_at: string
          report: NonNullable<Json>
          scope_key: string
        }
        ComputedFields: never
        Insert: {
          fetched_at?: string
          report: NonNullable<Json>
          scope_key: string
        }
        Update: {
          fetched_at?: string
          report?: NonNullable<Json>
          scope_key?: string
        }
        Relationships: []
      }
      cart_items: {
        Row: {
          created_at: string | null
          id: string
          price: number
          product_image: string
          product_name: string
          quantity: number
          size: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          price: number
          product_image: string
          product_name: string
          quantity?: number
          size: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          price?: number
          product_image?: string
          product_name?: string
          quantity?: number
          size?: string
          user_id?: string
        }
        Relationships: []
      }
      consultation_requests: {
        Row: {
          comment: string | null
          created_at: string
          email: string
          id: string
          name: string
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          email: string
          id?: string
          name: string
          phone?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string
          email?: string
          id?: string
          name?: string
          phone?: string | null
        }
        Relationships: []
      }
      cta_events: {
        Row: {
          created_at: string
          cta: string
          id: string
          meta: Json | null
          path: string | null
          referrer: string | null
          session_id: string | null
          user_agent: string | null
          user_id: string | null
          viewport_h: number | null
          viewport_w: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cta: string
          id?: string
          meta?: Json | null
          path?: string | null
          referrer?: string | null
          session_id?: string | null
          user_agent?: string | null
          user_id?: string | null
          viewport_h?: number | null
          viewport_w?: number | null
        }
        Update: {
          created_at?: string
          cta?: string
          id?: string
          meta?: Json | null
          path?: string | null
          referrer?: string | null
          session_id?: string | null
          user_agent?: string | null
          user_id?: string | null
          viewport_h?: number | null
          viewport_w?: number | null
        }
        Relationships: []
      }
      email_events: {
        Row: {
          conversion_kind: string | null
          created_at: string
          event_type: string
          id: string
          message_id: string | null
          metadata: NonNullable<Json>
          recipient_email: string
          template_name: string
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          conversion_kind?: string | null
          created_at?: string
          event_type: string
          id?: string
          message_id?: string | null
          metadata?: NonNullable<Json>
          recipient_email: string
          template_name: string
          variant?: string | null
        }
        Update: {
          conversion_kind?: string | null
          created_at?: string
          event_type?: string
          id?: string
          message_id?: string | null
          metadata?: NonNullable<Json>
          recipient_email?: string
          template_name?: string
          variant?: string | null
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      formulation_rules: {
        Row: {
          actions: NonNullable<Json>
          conditions: NonNullable<Json>
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          priority: number | null
          rule_name: string
          rule_type: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          actions: NonNullable<Json>
          conditions: NonNullable<Json>
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          priority?: number | null
          rule_name: string
          rule_type: string
          updated_at?: string | null
        }
        Update: {
          actions?: NonNullable<Json>
          conditions?: NonNullable<Json>
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          priority?: number | null
          rule_name?: string
          rule_type?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      fragrance_notes: {
        Row: {
          age_ranges: Json | null
          category: string
          climates: Json | null
          created_at: string | null
          description: string | null
          family: string
          id: string
          intensity: number
          is_active: boolean | null
          longevity: number
          name: string
          occasions: Json | null
          personality_matches: Json | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          age_ranges?: Json | null
          category: string
          climates?: Json | null
          created_at?: string | null
          description?: string | null
          family: string
          id?: string
          intensity: number
          is_active?: boolean | null
          longevity: number
          name: string
          occasions?: Json | null
          personality_matches?: Json | null
          updated_at?: string | null
        }
        Update: {
          age_ranges?: Json | null
          category?: string
          climates?: Json | null
          created_at?: string | null
          description?: string | null
          family?: string
          id?: string
          intensity?: number
          is_active?: boolean | null
          longevity?: number
          name?: string
          occasions?: Json | null
          personality_matches?: Json | null
          updated_at?: string | null
        }
        Relationships: []
      }
      gift_cards: {
        Row: {
          amount_inr: number
          balance_inr: number
          code: string
          created_at: string
          delivery_type: string
          id: string
          order_id: string | null
          personal_message: string | null
          purchaser_id: string | null
          recipient_email: string | null
          recipient_name: string
          redeemed_at: string | null
          redeemed_by: string | null
          sender_name: string
          shipping_address: Json | null
          status: string
          tier: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_inr: number
          balance_inr: number
          code: string
          created_at?: string
          delivery_type: string
          id?: string
          order_id?: string | null
          personal_message?: string | null
          purchaser_id?: string | null
          recipient_email?: string | null
          recipient_name: string
          redeemed_at?: string | null
          redeemed_by?: string | null
          sender_name: string
          shipping_address?: Json | null
          status?: string
          tier: string
          updated_at?: string
        }
        Update: {
          amount_inr?: number
          balance_inr?: number
          code?: string
          created_at?: string
          delivery_type?: string
          id?: string
          order_id?: string | null
          personal_message?: string | null
          purchaser_id?: string | null
          recipient_email?: string | null
          recipient_name?: string
          redeemed_at?: string | null
          redeemed_by?: string | null
          sender_name?: string
          shipping_address?: Json | null
          status?: string
          tier?: string
          updated_at?: string
        }
        Relationships: []
      }
      ingredient_mappings: {
        Row: {
          created_at: string | null
          density: number | null
          id: string
          ingredient_code: string
          is_active: boolean | null
          ml_per_second: number | null
          note_name: string
          pump_id: string | null
          stock_level: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          density?: number | null
          id?: string
          ingredient_code: string
          is_active?: boolean | null
          ml_per_second?: number | null
          note_name: string
          pump_id?: string | null
          stock_level?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          density?: number | null
          id?: string
          ingredient_code?: string
          is_active?: boolean | null
          ml_per_second?: number | null
          note_name?: string
          pump_id?: string | null
          stock_level?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      machine_formulas: {
        Row: {
          created_at: string | null
          formula_name: string
          fragrance_code: string
          id: string
          ingredients_formula: Json | null
          is_active: boolean | null
          notes_formula: NonNullable<Json>
          pump_instructions: Json | null
          saved_scent_id: string | null
          total_volume_ml: number | null
          updated_at: string | null
          version: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          formula_name: string
          fragrance_code: string
          id?: string
          ingredients_formula?: Json | null
          is_active?: boolean | null
          notes_formula: NonNullable<Json>
          pump_instructions?: Json | null
          saved_scent_id?: string | null
          total_volume_ml?: number | null
          updated_at?: string | null
          version?: number | null
        }
        Update: {
          created_at?: string | null
          formula_name?: string
          fragrance_code?: string
          id?: string
          ingredients_formula?: Json | null
          is_active?: boolean | null
          notes_formula?: NonNullable<Json>
          pump_instructions?: Json | null
          saved_scent_id?: string | null
          total_volume_ml?: number | null
          updated_at?: string | null
          version?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "machine_formulas_saved_scent_id_fkey"
            columns: ["saved_scent_id"]
            isOneToOne: false
            referencedRelation: "saved_scents"
            referencedColumns: ["id"]
          },
        ]
      }
      machine_messages: {
        Row: {
          created_at: string
          error: string | null
          fragrance_code: string | null
          id: string
          job_id: string | null
          ok: boolean
          payload: NonNullable<Json>
          topic: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          fragrance_code?: string | null
          id?: string
          job_id?: string | null
          ok?: boolean
          payload?: NonNullable<Json>
          topic?: string
        }
        Update: {
          created_at?: string
          error?: string | null
          fragrance_code?: string | null
          id?: string
          job_id?: string | null
          ok?: boolean
          payload?: NonNullable<Json>
          topic?: string
        }
        Relationships: []
      }
      magic_orders: {
        Row: {
          cart_id: string
          created_at: string
          id: string
          order_status_url: string | null
          razorpay_order_id: string
          razorpay_payment_id: string | null
          result: Json | null
          shopify_checkout_id: string | null
          shopify_order_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cart_id: string
          created_at?: string
          id?: string
          order_status_url?: string | null
          razorpay_order_id: string
          razorpay_payment_id?: string | null
          result?: Json | null
          shopify_checkout_id?: string | null
          shopify_order_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          cart_id?: string
          created_at?: string
          id?: string
          order_status_url?: string | null
          razorpay_order_id?: string
          razorpay_payment_id?: string | null
          result?: Json | null
          shopify_checkout_id?: string | null
          shopify_order_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      order_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          metadata: NonNullable<Json>
          occurred_at: string
          order_id: string
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          metadata?: NonNullable<Json>
          occurred_at?: string
          order_id: string
          source?: string
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          metadata?: NonNullable<Json>
          occurred_at?: string
          order_id?: string
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          attributes: NonNullable<Json>
          created_at: string | null
          id: string
          order_id: string
          price: number
          product_image: string
          product_name: string
          quantity: number
          size: string
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          created_at?: string | null
          id?: string
          order_id: string
          price: number
          product_image: string
          product_name: string
          quantity: number
          size: string
        }
        Update: {
          attributes?: NonNullable<Json>
          created_at?: string | null
          id?: string
          order_id?: string
          price?: number
          product_image?: string
          product_name?: string
          quantity?: number
          size?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          created_at: string | null
          delivery_fee: number
          delivery_type: string
          discount_applied: number | null
          discount_code: string | null
          estimated_delivery: string | null
          id: string
          order_number: string
          payment_gateway: string | null
          payment_method: string | null
          referral_reward_id: string | null
          shipping_address: NonNullable<Json>
          shopify_checkout_url: string | null
          shopify_order_id: string | null
          shopify_order_number: string | null
          status: string
          subtotal: number
          total: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          delivery_fee?: number
          delivery_type: string
          discount_applied?: number | null
          discount_code?: string | null
          estimated_delivery?: string | null
          id?: string
          order_number: string
          payment_gateway?: string | null
          payment_method?: string | null
          referral_reward_id?: string | null
          shipping_address: NonNullable<Json>
          shopify_checkout_url?: string | null
          shopify_order_id?: string | null
          shopify_order_number?: string | null
          status?: string
          subtotal: number
          total: number
          user_id: string
        }
        Update: {
          created_at?: string | null
          delivery_fee?: number
          delivery_type?: string
          discount_applied?: number | null
          discount_code?: string | null
          estimated_delivery?: string | null
          id?: string
          order_number?: string
          payment_gateway?: string | null
          payment_method?: string | null
          referral_reward_id?: string | null
          shipping_address?: NonNullable<Json>
          shopify_checkout_url?: string | null
          shopify_order_id?: string | null
          shopify_order_number?: string | null
          status?: string
          subtotal?: number
          total?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_referral_reward_id_fkey"
            columns: ["referral_reward_id"]
            isOneToOne: false
            referencedRelation: "referral_rewards"
            referencedColumns: ["id"]
          },
        ]
      }
      phone_otps: {
        Row: {
          attempts: number
          consumed_at: string | null
          created_at: string
          expires_at: string
          id: string
          otp_hash: string
          phone: string
          salt: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          consumed_at?: string | null
          created_at?: string
          expires_at: string
          id?: string
          otp_hash: string
          phone: string
          salt: string
        }
        Update: {
          attempts?: number
          consumed_at?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          otp_hash?: string
          phone?: string
          salt?: string
        }
        Relationships: []
      }
      prelaunch_signups: {
        Row: {
          created_at: string
          email: string
          first_name: string
          id: string
          phone: string
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          first_name: string
          id?: string
          phone: string
          utm_source?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          phone?: string
          utm_source?: string | null
        }
        Relationships: []
      }
      product_reviews: {
        Row: {
          body: string
          created_at: string
          id: string
          moderated_at: string | null
          moderated_by: string | null
          product_handle: string
          rating: number
          saved_scent_id: string | null
          status: string
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          moderated_at?: string | null
          moderated_by?: string | null
          product_handle: string
          rating: number
          saved_scent_id?: string | null
          status?: string
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          moderated_at?: string | null
          moderated_by?: string | null
          product_handle?: string
          rating?: number
          saved_scent_id?: string | null
          status?: string
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_reviews_saved_scent_id_fkey"
            columns: ["saved_scent_id"]
            isOneToOne: false
            referencedRelation: "saved_scents"
            referencedColumns: ["id"]
          },
        ]
      }
      production_queue: {
        Row: {
          completed_at: string | null
          created_at: string | null
          formula: NonNullable<Json>
          fragrance_code: string
          id: string
          machine_notes: string | null
          order_id: string | null
          quantity: number
          recipe_code: string | null
          saved_scent_id: string | null
          size: string
          started_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          formula: NonNullable<Json>
          fragrance_code: string
          id?: string
          machine_notes?: string | null
          order_id?: string | null
          quantity?: number
          recipe_code?: string | null
          saved_scent_id?: string | null
          size: string
          started_at?: string | null
          status?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          formula?: NonNullable<Json>
          fragrance_code?: string
          id?: string
          machine_notes?: string | null
          order_id?: string | null
          quantity?: number
          recipe_code?: string | null
          saved_scent_id?: string | null
          size?: string
          started_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "production_queue_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_queue_saved_scent_id_fkey"
            columns: ["saved_scent_id"]
            isOneToOne: false
            referencedRelation: "saved_scents"
            referencedColumns: ["id"]
          },
        ]
      }
      production_recipe_allocations: {
        Row: {
          job_id: string
          recipe_code: string
        }
        ComputedFields: never
        Insert: {
          job_id: string
          recipe_code: string
        }
        Update: {
          job_id?: string
          recipe_code?: string
        }
        Relationships: []
      }
      production_recipe_counter: {
        Row: {
          next_number: number
          singleton: boolean
        }
        ComputedFields: never
        Insert: {
          next_number?: number
          singleton?: boolean
        }
        Update: {
          next_number?: number
          singleton?: boolean
        }
        Relationships: []
      }
      profiles: {
        Row: {
          address_line1: string | null
          address_line2: string | null
          city: string | null
          country: string | null
          created_at: string | null
          email: string
          full_name: string | null
          id: string
          phone: string | null
          pincode: string | null
          state: string | null
        }
        ComputedFields: never
        Insert: {
          address_line1?: string | null
          address_line2?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          email: string
          full_name?: string | null
          id: string
          phone?: string | null
          pincode?: string | null
          state?: string | null
        }
        Update: {
          address_line1?: string | null
          address_line2?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          email?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          pincode?: string | null
          state?: string | null
        }
        Relationships: []
      }
      pumps: {
        Row: {
          created_at: string
          id: string
          ingredient_code: string | null
          is_active: boolean
          is_solvent: boolean
          label: string
          ml_per_second: number
          note_name: string | null
          position: number
          pump_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ingredient_code?: string | null
          is_active?: boolean
          is_solvent?: boolean
          label: string
          ml_per_second?: number
          note_name?: string | null
          position: number
          pump_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          ingredient_code?: string | null
          is_active?: boolean
          is_solvent?: boolean
          label?: string
          ml_per_second?: number
          note_name?: string | null
          position?: number
          pump_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      quiz_progress: {
        Row: {
          answers: NonNullable<Json>
          created_at: string
          current_step: number
          id: string
          last_updated: string
          quiz_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          created_at?: string
          current_step?: number
          id?: string
          last_updated?: string
          quiz_type: string
          user_id: string
        }
        Update: {
          answers?: NonNullable<Json>
          created_at?: string
          current_step?: number
          id?: string
          last_updated?: string
          quiz_type?: string
          user_id?: string
        }
        Relationships: []
      }
      quiz_questions: {
        Row: {
          created_at: string | null
          helper_text: string | null
          id: string
          is_active: boolean | null
          is_required: boolean | null
          max_value: number | null
          min_value: number | null
          options: Json | null
          order_index: number
          question_key: string
          question_text: string
          question_type: string
          quiz_type: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          helper_text?: string | null
          id?: string
          is_active?: boolean | null
          is_required?: boolean | null
          max_value?: number | null
          min_value?: number | null
          options?: Json | null
          order_index: number
          question_key: string
          question_text: string
          question_type: string
          quiz_type?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          helper_text?: string | null
          id?: string
          is_active?: boolean | null
          is_required?: boolean | null
          max_value?: number | null
          min_value?: number | null
          options?: Json | null
          order_index?: number
          question_key?: string
          question_text?: string
          question_type?: string
          quiz_type?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      quiz_responses: {
        Row: {
          answers: NonNullable<Json>
          completed: boolean | null
          created_at: string
          id: string
          session_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          answers: NonNullable<Json>
          completed?: boolean | null
          created_at?: string
          id?: string
          session_id?: string
          user_id?: string | null
        }
        Update: {
          answers?: NonNullable<Json>
          completed?: boolean | null
          created_at?: string
          id?: string
          session_id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      quiz_result_shares: {
        Row: {
          created_at: string
          fragrance_code: string | null
          fragrance_name: string
          id: string
          og_image_prompt: string | null
          og_image_status: string
          og_image_url: string | null
          saved_scent_id: string | null
          summary: string | null
          token: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fragrance_code?: string | null
          fragrance_name: string
          id?: string
          og_image_prompt?: string | null
          og_image_status?: string
          og_image_url?: string | null
          saved_scent_id?: string | null
          summary?: string | null
          token: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          fragrance_code?: string | null
          fragrance_name?: string
          id?: string
          og_image_prompt?: string | null
          og_image_status?: string
          og_image_url?: string | null
          saved_scent_id?: string | null
          summary?: string | null
          token?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quiz_result_shares_saved_scent_id_fkey"
            columns: ["saved_scent_id"]
            isOneToOne: false
            referencedRelation: "saved_scents"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_sessions: {
        Row: {
          browser_fingerprint: Json | null
          completed_at: string
          converted: boolean
          converted_at: string | null
          created_at: string
          customer_profile: NonNullable<Json>
          email: string | null
          email_code_attempts: number
          email_code_expires_at: string | null
          email_code_hash: string | null
          email_verified_at: string | null
          expires_at: string
          formula_results: NonNullable<Json>
          id: string
          last_retargeted_at: string | null
          last_seen_at: string | null
          name: string | null
          order_value: number | null
          pending_email: string | null
          phone: string | null
          quiz_answers: NonNullable<Json>
          quiz_type: string | null
          retarget_count: number
          retargeted: boolean
          session_id: string
          source_url: string | null
          status: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          browser_fingerprint?: Json | null
          completed_at?: string
          converted?: boolean
          converted_at?: string | null
          created_at?: string
          customer_profile?: NonNullable<Json>
          email?: string | null
          email_code_attempts?: number
          email_code_expires_at?: string | null
          email_code_hash?: string | null
          email_verified_at?: string | null
          expires_at?: string
          formula_results?: NonNullable<Json>
          id?: string
          last_retargeted_at?: string | null
          last_seen_at?: string | null
          name?: string | null
          order_value?: number | null
          pending_email?: string | null
          phone?: string | null
          quiz_answers?: NonNullable<Json>
          quiz_type?: string | null
          retarget_count?: number
          retargeted?: boolean
          session_id: string
          source_url?: string | null
          status?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          browser_fingerprint?: Json | null
          completed_at?: string
          converted?: boolean
          converted_at?: string | null
          created_at?: string
          customer_profile?: NonNullable<Json>
          email?: string | null
          email_code_attempts?: number
          email_code_expires_at?: string | null
          email_code_hash?: string | null
          email_verified_at?: string | null
          expires_at?: string
          formula_results?: NonNullable<Json>
          id?: string
          last_retargeted_at?: string | null
          last_seen_at?: string | null
          name?: string | null
          order_value?: number | null
          pending_email?: string | null
          phone?: string | null
          quiz_answers?: NonNullable<Json>
          quiz_type?: string | null
          retarget_count?: number
          retargeted?: boolean
          session_id?: string
          source_url?: string | null
          status?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      referral_redemptions: {
        Row: {
          id: string
          order_id: string | null
          redeemed_at: string
          redeemer_email: string
          referral_code: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          order_id?: string | null
          redeemed_at?: string
          redeemer_email: string
          referral_code: string
        }
        Update: {
          id?: string
          order_id?: string | null
          redeemed_at?: string
          redeemer_email?: string
          referral_code?: string
        }
        Relationships: []
      }
      referral_rewards: {
        Row: {
          completed_at: string | null
          created_at: string | null
          id: string
          referee_discount_amount: number | null
          referee_discount_used: boolean | null
          referee_email: string | null
          referee_id: string | null
          referee_order_id: string | null
          referral_id: string
          referrer_discount_amount: number | null
          referrer_discount_used: boolean | null
          referrer_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          id?: string
          referee_discount_amount?: number | null
          referee_discount_used?: boolean | null
          referee_email?: string | null
          referee_id?: string | null
          referee_order_id?: string | null
          referral_id: string
          referrer_discount_amount?: number | null
          referrer_discount_used?: boolean | null
          referrer_id: string
          status?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          id?: string
          referee_discount_amount?: number | null
          referee_discount_used?: boolean | null
          referee_email?: string | null
          referee_id?: string | null
          referee_order_id?: string | null
          referral_id?: string
          referrer_discount_amount?: number | null
          referrer_discount_used?: boolean | null
          referrer_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_rewards_referee_order_id_fkey"
            columns: ["referee_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referral_rewards_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "referrals"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_visits: {
        Row: {
          created_at: string
          id: string
          ip_hash: string | null
          path: string | null
          referral_code: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ip_hash?: string | null
          path?: string | null
          referral_code: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          ip_hash?: string | null
          path?: string | null
          referral_code?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      referrals: {
        Row: {
          created_at: string | null
          expires_at: string | null
          fragrance_id: string | null
          id: string
          max_uses: number | null
          referral_code: string
          referrer_id: string
          uses_count: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          expires_at?: string | null
          fragrance_id?: string | null
          id?: string
          max_uses?: number | null
          referral_code: string
          referrer_id: string
          uses_count?: number | null
        }
        Update: {
          created_at?: string | null
          expires_at?: string | null
          fragrance_id?: string | null
          id?: string
          max_uses?: number | null
          referral_code?: string
          referrer_id?: string
          uses_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "referrals_fragrance_id_fkey"
            columns: ["fragrance_id"]
            isOneToOne: false
            referencedRelation: "saved_scents"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_scents: {
        Row: {
          created_at: string | null
          creator_tag: string | null
          formula: NonNullable<Json>
          formulation_notes: string | null
          fragrance_code: string | null
          id: string
          intensity: number | null
          is_public: boolean | null
          last_shared_at: string | null
          longevity: number | null
          match_score: number | null
          name: string
          prices: Json | null
          quiz_answers: Json | null
          share_count: number | null
          share_token: string | null
          shopify_product_id: string | null
          shopify_variant_id: string | null
          user_id: string
          visual_data: Json | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          creator_tag?: string | null
          formula: NonNullable<Json>
          formulation_notes?: string | null
          fragrance_code?: string | null
          id?: string
          intensity?: number | null
          is_public?: boolean | null
          last_shared_at?: string | null
          longevity?: number | null
          match_score?: number | null
          name: string
          prices?: Json | null
          quiz_answers?: Json | null
          share_count?: number | null
          share_token?: string | null
          shopify_product_id?: string | null
          shopify_variant_id?: string | null
          user_id: string
          visual_data?: Json | null
        }
        Update: {
          created_at?: string | null
          creator_tag?: string | null
          formula?: NonNullable<Json>
          formulation_notes?: string | null
          fragrance_code?: string | null
          id?: string
          intensity?: number | null
          is_public?: boolean | null
          last_shared_at?: string | null
          longevity?: number | null
          match_score?: number | null
          name?: string
          prices?: Json | null
          quiz_answers?: Json | null
          share_count?: number | null
          share_token?: string | null
          shopify_product_id?: string | null
          shopify_variant_id?: string | null
          user_id?: string
          visual_data?: Json | null
        }
        Relationships: []
      }
      shopify_product_mappings: {
        Row: {
          created_at: string | null
          id: string
          saved_scent_id: string | null
          shopify_product_id: string
          shopify_variant_id: string
          size: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          saved_scent_id?: string | null
          shopify_product_id: string
          shopify_variant_id: string
          size: string
        }
        Update: {
          created_at?: string | null
          id?: string
          saved_scent_id?: string | null
          shopify_product_id?: string
          shopify_variant_id?: string
          size?: string
        }
        Relationships: [
          {
            foreignKeyName: "shopify_product_mappings_saved_scent_id_fkey"
            columns: ["saved_scent_id"]
            isOneToOne: false
            referencedRelation: "saved_scents"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          created_at: string | null
          frequency: string
          id: string
          next_delivery: string
          price: number
          product_name: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          frequency: string
          id?: string
          next_delivery: string
          price: number
          product_name: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          frequency?: string
          id?: string
          next_delivery?: string
          price?: number
          product_name?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      upi_notify_requests: {
        Row: {
          cart_items: NonNullable<Json>
          created_at: string
          email: string | null
          id: string
          phone: string | null
          source_path: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          cart_items?: NonNullable<Json>
          created_at?: string
          email?: string | null
          id?: string
          phone?: string | null
          source_path?: string | null
          utm_source?: string | null
        }
        Update: {
          cart_items?: NonNullable<Json>
          created_at?: string
          email?: string | null
          id?: string
          phone?: string | null
          source_path?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      waitlist_signups: {
        Row: {
          created_at: string
          email: string | null
          email_variant: string | null
          first_name: string | null
          id: string
          intensity: string | null
          phone: string | null
          phone_verified_at: string | null
          referral_code: string
          referred_by: string | null
          scent_families: string[] | null
          utm_source: string | null
          wear_time: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          email_variant?: string | null
          first_name?: string | null
          id?: string
          intensity?: string | null
          phone?: string | null
          phone_verified_at?: string | null
          referral_code: string
          referred_by?: string | null
          scent_families?: string[] | null
          utm_source?: string | null
          wear_time?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          email_variant?: string | null
          first_name?: string | null
          id?: string
          intensity?: string | null
          phone?: string | null
          phone_verified_at?: string | null
          referral_code?: string
          referred_by?: string | null
          scent_families?: string[] | null
          utm_source?: string | null
          wear_time?: string | null
        }
        Relationships: []
      }
      whatsapp_optins: {
        Row: {
          cart_id: string | null
          consent: boolean
          created_at: string
          id: string
          phone: string
          shopify_note_status: string
          shopify_order_id: string | null
          shopify_order_number: string | null
          source: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          cart_id?: string | null
          consent?: boolean
          created_at?: string
          id?: string
          phone: string
          shopify_note_status?: string
          shopify_order_id?: string | null
          shopify_order_number?: string | null
          source?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          cart_id?: string | null
          consent?: boolean
          created_at?: string
          id?: string
          phone?: string
          shopify_note_status?: string
          shopify_order_id?: string | null
          shopify_order_number?: string | null
          source?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_referral_reward: {
        Args: { _referral_code: string }
        Returns: string
      }
      create_waitlist_signup: {
        Args: {
          _email?: string
          _email_variant?: string
          _first_name?: string
          _phone?: string
          _phone_verified?: boolean
          _referred_by?: string
          _utm_source?: string
        }
        Returns: Json
      }
      gen_bzk_code: { Args: Record<PropertyKey, never>; Returns: string }
      generate_machine_formula: {
        Args: {
          p_formula_name: string
          p_fragrance_code: string
          p_notes_formula: Json
          p_saved_scent_id: string
          p_total_volume_ml?: number
        }
        Returns: string
      }
      get_shared_fragrance: {
        Args: { _share_token: string }
        Returns: {
          created_at: string | null
          creator_tag: string | null
          formula: NonNullable<Json>
          formulation_notes: string | null
          fragrance_code: string | null
          id: string
          intensity: number | null
          is_public: boolean | null
          last_shared_at: string | null
          longevity: number | null
          match_score: number | null
          name: string
          prices: Json | null
          quiz_answers: Json | null
          share_count: number | null
          share_token: string | null
          shopify_product_id: string | null
          shopify_variant_id: string | null
          user_id: string
          visual_data: Json | null
        }
        SetofOptions: {
          from: "*"
          to: "saved_scents"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      get_waitlist_signup: { Args: { _phone: string }; Returns: Json }
      link_whatsapp_optin_order: {
        Args: { p_cart_id: string; p_order_number: string }
        Returns: Json
      }
      prelaunch_signups_count: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      prelaunch_spots_left: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      redeem_referral_reward: {
        Args: { _reward_id: string }
        Returns: undefined
      }
      referrals_open: { Args: Record<PropertyKey, never>; Returns: boolean }
      save_waitlist_preferences: {
        Args: {
          _intensity?: string
          _phone: string
          _scent_families?: string[]
          _wear_time?: string
        }
        Returns: boolean
      }
      spots_remaining: { Args: Record<PropertyKey, never>; Returns: number }
      total_redemptions: { Args: Record<PropertyKey, never>; Returns: number }
      trim_production_queue: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      validate_referral_code: { Args: { _code: string }; Returns: Json }
    }
    Enums: {
      app_role: "admin" | "user"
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
    },
  },
} as const
