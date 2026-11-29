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
      admin_access_grants: {
        Row: {
          granted_at: string
          granted_by: string | null
          user_id: string
        }
        Insert: {
          granted_at?: string
          granted_by?: string | null
          user_id: string
        }
        Update: {
          granted_at?: string
          granted_by?: string | null
          user_id?: string
        }
        Relationships: []
      }
      agenda_attendance: {
        Row: {
          event_id: string
          note: string
          recorded_by: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          event_id: string
          note?: string
          recorded_by: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          event_id?: string
          note?: string
          recorded_by?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agenda_attendance_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "agenda_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_attendance_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_attendance_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      agenda_attendance_history: {
        Row: {
          actor_id: string
          created_at: string
          event_id: string
          id: string
          new_status: string
          note: string
          old_status: string | null
          user_id: string
        }
        Insert: {
          actor_id: string
          created_at?: string
          event_id: string
          id?: string
          new_status: string
          note?: string
          old_status?: string | null
          user_id: string
        }
        Update: {
          actor_id?: string
          created_at?: string
          event_id?: string
          id?: string
          new_status?: string
          note?: string
          old_status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agenda_attendance_history_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_attendance_history_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "agenda_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_attendance_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      agenda_events: {
        Row: {
          agenda: string
          archived_at: string | null
          attendance_enabled: boolean
          created_at: string
          created_by: string
          ends_at: string
          id: string
          kind: string
          location: string
          minutes: string
          organizer_id: string
          recurrence: string
          sector_id: number
          series_id: string | null
          starts_at: string
          status: string
          team_wide: boolean
          test_mode: string | null
          title: string
          updated_at: string
        }
        Insert: {
          agenda?: string
          archived_at?: string | null
          attendance_enabled?: boolean
          created_at?: string
          created_by: string
          ends_at: string
          id?: string
          kind: string
          location: string
          minutes?: string
          organizer_id: string
          recurrence?: string
          sector_id: number
          series_id?: string | null
          starts_at: string
          status?: string
          team_wide?: boolean
          test_mode?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          agenda?: string
          archived_at?: string | null
          attendance_enabled?: boolean
          created_at?: string
          created_by?: string
          ends_at?: string
          id?: string
          kind?: string
          location?: string
          minutes?: string
          organizer_id?: string
          recurrence?: string
          sector_id?: number
          series_id?: string | null
          starts_at?: string
          status?: string
          team_wide?: boolean
          test_mode?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agenda_events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_events_organizer_id_fkey"
            columns: ["organizer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_events_sector_id_fkey"
            columns: ["sector_id"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["id"]
          },
        ]
      }
      agenda_files: {
        Row: {
          created_at: string
          event_id: string
          id: string
          name: string
          path: string
          uploaded_by: string
        }
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          name: string
          path: string
          uploaded_by: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          name?: string
          path?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "agenda_files_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "agenda_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_files_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      agenda_history: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          details: Json
          event_id: string
          id: string
        }
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          details?: Json
          event_id: string
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          details?: Json
          event_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agenda_history_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_history_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "agenda_events"
            referencedColumns: ["id"]
          },
        ]
      }
      agenda_invitees: {
        Row: {
          event_id: string
          kind: string
          responded_at: string | null
          response: string
          user_id: string
        }
        Insert: {
          event_id: string
          kind?: string
          responded_at?: string | null
          response?: string
          user_id: string
        }
        Update: {
          event_id?: string
          kind?: string
          responded_at?: string | null
          response?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agenda_invitees_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "agenda_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_invitees_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      aircraft: {
        Row: {
          archived_at: string | null
          created_at: string
          created_by: string
          id: string
          name: string
          project: string | null
        }
        Insert: {
          archived_at?: string | null
          created_at?: string
          created_by?: string
          id?: string
          name: string
          project?: string | null
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          created_by?: string
          id?: string
          name?: string
          project?: string | null
        }
        Relationships: []
      }
      aircraft_parameter_history: {
        Row: {
          aircraft_id: string
          changed_at: string
          changed_by: string
          id: number
          name: string
          new_value: string | null
          note: string | null
          old_value: string | null
          origin: string | null
          parameter_id: string
          unit: string
          version: number
        }
        Insert: {
          aircraft_id: string
          changed_at?: string
          changed_by: string
          id?: number
          name: string
          new_value?: string | null
          note?: string | null
          old_value?: string | null
          origin?: string | null
          parameter_id: string
          unit: string
          version: number
        }
        Update: {
          aircraft_id?: string
          changed_at?: string
          changed_by?: string
          id?: number
          name?: string
          new_value?: string | null
          note?: string | null
          old_value?: string | null
          origin?: string | null
          parameter_id?: string
          unit?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "aircraft_parameter_history_parameter_id_fkey"
            columns: ["parameter_id"]
            isOneToOne: false
            referencedRelation: "aircraft_parameters"
            referencedColumns: ["id"]
          },
        ]
      }
      aircraft_parameters: {
        Row: {
          aircraft_id: string
          archived_at: string | null
          category: string
          id: string
          name: string
          note: string | null
          origin: string | null
          text_value: string | null
          unit: string
          updated_at: string
          updated_by: string
          value: number | null
          version: number
        }
        Insert: {
          aircraft_id: string
          archived_at?: string | null
          category: string
          id?: string
          name: string
          note?: string | null
          origin?: string | null
          text_value?: string | null
          unit: string
          updated_at?: string
          updated_by?: string
          value?: number | null
          version?: number
        }
        Update: {
          aircraft_id?: string
          archived_at?: string | null
          category?: string
          id?: string
          name?: string
          note?: string | null
          origin?: string | null
          text_value?: string | null
          unit?: string
          updated_at?: string
          updated_by?: string
          value?: number | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "aircraft_parameters_aircraft_id_fkey"
            columns: ["aircraft_id"]
            isOneToOne: false
            referencedRelation: "aircraft"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          area: string
          created_at: string
          details: Json | null
          entity: string | null
          entity_id: string | null
          id: string
        }
        Insert: {
          action: string
          actor_id?: string | null
          area?: string
          created_at?: string
          details?: Json | null
          entity?: string | null
          entity_id?: string | null
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          area?: string
          created_at?: string
          details?: Json | null
          entity?: string | null
          entity_id?: string | null
          id?: string
        }
        Relationships: []
      }
      brand_assets: {
        Row: {
          approved: boolean
          archived_at: string | null
          created_at: string
          created_by: string
          external_url: string | null
          id: string
          kind: string
          path: string | null
          title: string
          version: string
        }
        Insert: {
          approved?: boolean
          archived_at?: string | null
          created_at?: string
          created_by: string
          external_url?: string | null
          id?: string
          kind: string
          path?: string | null
          title: string
          version?: string
        }
        Update: {
          approved?: boolean
          archived_at?: string | null
          created_at?: string
          created_by?: string
          external_url?: string | null
          id?: string
          kind?: string
          path?: string | null
          title?: string
          version?: string
        }
        Relationships: []
      }
      competition_dates: {
        Row: {
          archived_at: string | null
          created_at: string
          created_by: string | null
          id: string
          location: string | null
          name: string
          starts_at: string
        }
        Insert: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          location?: string | null
          name: string
          starts_at: string
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          location?: string | null
          name?: string
          starts_at?: string
        }
        Relationships: []
      }
      event_coverages: {
        Row: {
          created_at: string
          created_by: string
          deliveries: string | null
          event_id: string
          filmmakers: string | null
          id: string
          interviewers: string | null
          materials: string | null
          photographers: string | null
          publishers: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          deliveries?: string | null
          event_id: string
          filmmakers?: string | null
          id?: string
          interviewers?: string | null
          materials?: string | null
          photographers?: string | null
          publishers?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          deliveries?: string | null
          event_id?: string
          filmmakers?: string | null
          id?: string
          interviewers?: string | null
          materials?: string | null
          photographers?: string | null
          publishers?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_coverages_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "agenda_events"
            referencedColumns: ["id"]
          },
        ]
      }
      fabrication_items: {
        Row: {
          aircraft_id: string | null
          archived_at: string | null
          created_at: string
          created_by: string
          description: string | null
          done_date: string | null
          due_date: string | null
          id: string
          name: string
          observations: string | null
          parent_id: string | null
          responsible_id: string
          sector_id: number
          start_date: string | null
          status: string
          task_id: string | null
          updated_at: string
        }
        Insert: {
          aircraft_id?: string | null
          archived_at?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          done_date?: string | null
          due_date?: string | null
          id?: string
          name: string
          observations?: string | null
          parent_id?: string | null
          responsible_id: string
          sector_id: number
          start_date?: string | null
          status?: string
          task_id?: string | null
          updated_at?: string
        }
        Update: {
          aircraft_id?: string | null
          archived_at?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          done_date?: string | null
          due_date?: string | null
          id?: string
          name?: string
          observations?: string | null
          parent_id?: string | null
          responsible_id?: string
          sector_id?: number
          start_date?: string | null
          status?: string
          task_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fabrication_items_aircraft_id_fkey"
            columns: ["aircraft_id"]
            isOneToOne: false
            referencedRelation: "aircraft"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fabrication_items_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "fabrication_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fabrication_items_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fabrication_items_sector_id_fkey"
            columns: ["sector_id"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fabrication_items_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_flags: {
        Row: {
          enabled: boolean
          key: string
          label: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          enabled?: boolean
          key: string
          label: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          enabled?: boolean
          key?: string
          label?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      fee_history: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: Json
          fee_id: string | null
          id: number
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details?: Json
          fee_id?: string | null
          id?: number
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: Json
          fee_id?: string | null
          id?: number
        }
        Relationships: [
          {
            foreignKeyName: "fee_history_fee_id_fkey"
            columns: ["fee_id"]
            isOneToOne: false
            referencedRelation: "membership_fees"
            referencedColumns: ["id"]
          },
        ]
      }
      fee_settings: {
        Row: {
          due_day: number | null
          id: boolean
          reference_value: number | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          due_day?: number | null
          id?: boolean
          reference_value?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          due_day?: number | null
          id?: boolean
          reference_value?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      flight_contributors: {
        Row: {
          added_by: string
          flight_id: string
          user_id: string
        }
        Insert: {
          added_by?: string
          flight_id: string
          user_id: string
        }
        Update: {
          added_by?: string
          flight_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "flight_contributors_flight_id_fkey"
            columns: ["flight_id"]
            isOneToOne: false
            referencedRelation: "flights"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flight_contributors_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      flight_notes: {
        Row: {
          author_id: string
          body: string
          created_at: string
          flight_id: string
          id: string
        }
        Insert: {
          author_id?: string
          body: string
          created_at?: string
          flight_id: string
          id?: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          flight_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "flight_notes_flight_id_fkey"
            columns: ["flight_id"]
            isOneToOne: false
            referencedRelation: "flights"
            referencedColumns: ["id"]
          },
        ]
      }
      flights: {
        Row: {
          aircraft_id: string | null
          archived_at: string | null
          configuration: string | null
          created_at: string
          created_by: string
          duration_min: number | null
          flown_at: string
          id: string
          incidents: string | null
          location: string
          objective: string
          observations: string | null
          pilot: string
          problem_id: string | null
          results: string | null
          sector_id: number
          test_id: string | null
          updated_at: string
          weather: string | null
        }
        Insert: {
          aircraft_id?: string | null
          archived_at?: string | null
          configuration?: string | null
          created_at?: string
          created_by?: string
          duration_min?: number | null
          flown_at: string
          id?: string
          incidents?: string | null
          location: string
          objective: string
          observations?: string | null
          pilot: string
          problem_id?: string | null
          results?: string | null
          sector_id: number
          test_id?: string | null
          updated_at?: string
          weather?: string | null
        }
        Update: {
          aircraft_id?: string | null
          archived_at?: string | null
          configuration?: string | null
          created_at?: string
          created_by?: string
          duration_min?: number | null
          flown_at?: string
          id?: string
          incidents?: string | null
          location?: string
          objective?: string
          observations?: string | null
          pilot?: string
          problem_id?: string | null
          results?: string | null
          sector_id?: number
          test_id?: string | null
          updated_at?: string
          weather?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "flights_aircraft_id_fkey"
            columns: ["aircraft_id"]
            isOneToOne: false
            referencedRelation: "aircraft"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flights_problem_fk"
            columns: ["problem_id"]
            isOneToOne: false
            referencedRelation: "problems"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flights_sector_id_fkey"
            columns: ["sector_id"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flights_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "tests"
            referencedColumns: ["id"]
          },
        ]
      }
      knowledge_entries: {
        Row: {
          aircraft_id: string | null
          archived_at: string | null
          body: string
          created_at: string
          created_by: string
          entry_date: string
          id: string
          kind: string
          refs: string | null
          search: unknown
          sector_id: number
          subject: string
          title: string
          updated_at: string
        }
        Insert: {
          aircraft_id?: string | null
          archived_at?: string | null
          body: string
          created_at?: string
          created_by?: string
          entry_date?: string
          id?: string
          kind: string
          refs?: string | null
          search?: unknown
          sector_id: number
          subject: string
          title: string
          updated_at?: string
        }
        Update: {
          aircraft_id?: string | null
          archived_at?: string | null
          body?: string
          created_at?: string
          created_by?: string
          entry_date?: string
          id?: string
          kind?: string
          refs?: string | null
          search?: unknown
          sector_id?: number
          subject?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "knowledge_entries_aircraft_id_fkey"
            columns: ["aircraft_id"]
            isOneToOne: false
            referencedRelation: "aircraft"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "knowledge_entries_sector_id_fkey"
            columns: ["sector_id"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["id"]
          },
        ]
      }
      marketing_history: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: Json
          id: number
          kind: string
          record_id: string
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details?: Json
          id?: number
          kind: string
          record_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: Json
          id?: number
          kind?: string
          record_id?: string
        }
        Relationships: []
      }
      marketing_publications: {
        Row: {
          approval_required: boolean
          archived_at: string | null
          caption: string | null
          created_at: string
          created_by: string
          event_id: string | null
          id: string
          platform: string
          published_at: string | null
          responsible_id: string | null
          scheduled_at: string | null
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          approval_required?: boolean
          archived_at?: string | null
          caption?: string | null
          created_at?: string
          created_by: string
          event_id?: string | null
          id?: string
          platform: string
          published_at?: string | null
          responsible_id?: string | null
          scheduled_at?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          approval_required?: boolean
          archived_at?: string | null
          caption?: string | null
          created_at?: string
          created_by?: string
          event_id?: string | null
          id?: string
          platform?: string
          published_at?: string | null
          responsible_id?: string | null
          scheduled_at?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketing_publications_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "agenda_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketing_publications_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      media_library: {
        Row: {
          approved: boolean
          archived_at: string | null
          category: string
          created_at: string
          external_url: string | null
          id: string
          kind: string
          path: string | null
          title: string
          uploaded_by: string
        }
        Insert: {
          approved?: boolean
          archived_at?: string | null
          category: string
          created_at?: string
          external_url?: string | null
          id?: string
          kind: string
          path?: string | null
          title: string
          uploaded_by: string
        }
        Update: {
          approved?: boolean
          archived_at?: string | null
          category?: string
          created_at?: string
          external_url?: string | null
          id?: string
          kind?: string
          path?: string | null
          title?: string
          uploaded_by?: string
        }
        Relationships: []
      }
      membership_fees: {
        Row: {
          adjustment_reason: string | null
          amount_due: number
          amount_paid: number
          competence: string
          created_at: string
          created_by: string
          due_date: string
          id: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          adjustment_reason?: string | null
          amount_due: number
          amount_paid?: number
          competence: string
          created_at?: string
          created_by: string
          due_date: string
          id?: string
          status: string
          updated_at?: string
          user_id: string
        }
        Update: {
          adjustment_reason?: string | null
          amount_due?: number
          amount_paid?: number
          competence?: string
          created_at?: string
          created_by?: string
          due_date?: string
          id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "membership_fees_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      memberships: {
        Row: {
          role: Database["public"]["Enums"]["operational_role"]
          sector_id: number
          updated_at: string
          updated_by: string | null
          user_id: string
        }
        Insert: {
          role?: Database["public"]["Enums"]["operational_role"]
          sector_id: number
          updated_at?: string
          updated_by?: string | null
          user_id: string
        }
        Update: {
          role?: Database["public"]["Enums"]["operational_role"]
          sector_id?: number
          updated_at?: string
          updated_by?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "memberships_sector_id_fkey"
            columns: ["sector_id"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          event_id: string | null
          id: string
          read_at: string | null
          task_id: string | null
          title: string
          user_id: string
        }
        Insert: {
          body?: string
          created_at?: string
          event_id?: string | null
          id?: string
          read_at?: string | null
          task_id?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          event_id?: string | null
          id?: string
          read_at?: string | null
          task_id?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "agenda_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      problems: {
        Row: {
          actions: string | null
          circumstances: string | null
          closed_at: string | null
          closure_note: string | null
          code: number
          created_at: string
          created_by: string
          criticality: string
          description: string
          fabrication_id: string | null
          flight_id: string | null
          id: string
          occurred_on: string
          scope: string
          sector_id: number
          solution: string | null
          status: string
          task_id: string | null
          test_id: string | null
          title: string
          triage_by: string | null
          updated_at: string
        }
        Insert: {
          actions?: string | null
          circumstances?: string | null
          closed_at?: string | null
          closure_note?: string | null
          code?: never
          created_at?: string
          created_by?: string
          criticality: string
          description: string
          fabrication_id?: string | null
          flight_id?: string | null
          id?: string
          occurred_on?: string
          scope: string
          sector_id: number
          solution?: string | null
          status?: string
          task_id?: string | null
          test_id?: string | null
          title: string
          triage_by?: string | null
          updated_at?: string
        }
        Update: {
          actions?: string | null
          circumstances?: string | null
          closed_at?: string | null
          closure_note?: string | null
          code?: never
          created_at?: string
          created_by?: string
          criticality?: string
          description?: string
          fabrication_id?: string | null
          flight_id?: string | null
          id?: string
          occurred_on?: string
          scope?: string
          sector_id?: number
          solution?: string | null
          status?: string
          task_id?: string | null
          test_id?: string | null
          title?: string
          triage_by?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "problems_fabrication_id_fkey"
            columns: ["fabrication_id"]
            isOneToOne: false
            referencedRelation: "fabrication_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "problems_flight_id_fkey"
            columns: ["flight_id"]
            isOneToOne: false
            referencedRelation: "flights"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "problems_sector_id_fkey"
            columns: ["sector_id"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "problems_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "problems_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "tests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "problems_triage_by_fkey"
            columns: ["triage_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          active: boolean
          birth_date: string | null
          course: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          joined_at: string | null
          phone: string | null
          photo_path: string | null
          updated_at: string
        }
        Insert: {
          active?: boolean
          birth_date?: string | null
          course?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id: string
          joined_at?: string | null
          phone?: string | null
          photo_path?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          birth_date?: string | null
          course?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          joined_at?: string | null
          phone?: string | null
          photo_path?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      purchase_approvals: {
        Row: {
          actor_id: string
          created_at: string
          decision: string
          id: string
          note: string | null
          purchase_id: string
          stage: string
        }
        Insert: {
          actor_id: string
          created_at?: string
          decision: string
          id?: string
          note?: string | null
          purchase_id: string
          stage: string
        }
        Update: {
          actor_id?: string
          created_at?: string
          decision?: string
          id?: string
          note?: string | null
          purchase_id?: string
          stage?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_approvals_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_history: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: Json
          id: number
          purchase_id: string
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details?: Json
          id?: number
          purchase_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: Json
          id?: number
          purchase_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_history_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_interests: {
        Row: {
          created_at: string
          created_by: string
          id: string
          purchase_id: string
          quantity: number
          removed_at: string | null
          removed_by: string | null
          sector_id: number
        }
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          purchase_id: string
          quantity: number
          removed_at?: string | null
          removed_by?: string | null
          sector_id: number
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          purchase_id?: string
          quantity?: number
          removed_at?: string | null
          removed_by?: string | null
          sector_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "purchase_interests_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_interests_sector_id_fkey"
            columns: ["sector_id"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["id"]
          },
        ]
      }
      purchases: {
        Row: {
          actual_value: number | null
          archived_at: string | null
          created_at: string
          created_by: string
          description: string | null
          estimated_price: number | null
          id: string
          justification: string | null
          name: string
          purchased_at: string | null
          purchased_by: string | null
          quantity: number
          reason: string | null
          received_at: string | null
          received_by: string | null
          reference_url: string | null
          sector_id: number
          status: string
          unit: string
          updated_at: string
        }
        Insert: {
          actual_value?: number | null
          archived_at?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          estimated_price?: number | null
          id?: string
          justification?: string | null
          name: string
          purchased_at?: string | null
          purchased_by?: string | null
          quantity: number
          reason?: string | null
          received_at?: string | null
          received_by?: string | null
          reference_url?: string | null
          sector_id: number
          status: string
          unit?: string
          updated_at?: string
        }
        Update: {
          actual_value?: number | null
          archived_at?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          estimated_price?: number | null
          id?: string
          justification?: string | null
          name?: string
          purchased_at?: string | null
          purchased_by?: string | null
          quantity?: number
          reason?: string | null
          received_at?: string | null
          received_by?: string | null
          reference_url?: string | null
          sector_id?: number
          status?: string
          unit?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchases_purchased_by_fkey"
            columns: ["purchased_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_received_by_fkey"
            columns: ["received_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_sector_id_fkey"
            columns: ["sector_id"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["id"]
          },
        ]
      }
      role_change_history: {
        Row: {
          changed_at: string
          changed_by: string | null
          id: string
          new_role: Database["public"]["Enums"]["operational_role"] | null
          new_sector: number | null
          old_role: Database["public"]["Enums"]["operational_role"] | null
          old_sector: number | null
          user_id: string
          via_admin: boolean
        }
        Insert: {
          changed_at?: string
          changed_by?: string | null
          id?: string
          new_role?: Database["public"]["Enums"]["operational_role"] | null
          new_sector?: number | null
          old_role?: Database["public"]["Enums"]["operational_role"] | null
          old_sector?: number | null
          user_id: string
          via_admin?: boolean
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          id?: string
          new_role?: Database["public"]["Enums"]["operational_role"] | null
          new_sector?: number | null
          old_role?: Database["public"]["Enums"]["operational_role"] | null
          old_sector?: number | null
          user_id?: string
          via_admin?: boolean
        }
        Relationships: []
      }
      sectors: {
        Row: {
          id: number
          name: string
          slug: string
        }
        Insert: {
          id: number
          name: string
          slug: string
        }
        Update: {
          id?: number
          name?: string
          slug?: string
        }
        Relationships: []
      }
      sponsor_commitments: {
        Row: {
          completed_at: string | null
          created_at: string
          created_by: string
          description: string | null
          due_date: string | null
          id: string
          sponsor_id: string
          status: string
          task_id: string | null
          title: string
          updated_at: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          due_date?: string | null
          id?: string
          sponsor_id: string
          status?: string
          task_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          due_date?: string | null
          id?: string
          sponsor_id?: string
          status?: string
          task_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sponsor_commitments_sponsor_id_fkey"
            columns: ["sponsor_id"]
            isOneToOne: false
            referencedRelation: "sponsors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sponsor_commitments_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      sponsor_interactions: {
        Row: {
          created_at: string
          created_by: string
          happened_at: string
          id: string
          kind: string
          sponsor_id: string
          summary: string
        }
        Insert: {
          created_at?: string
          created_by: string
          happened_at?: string
          id?: string
          kind: string
          sponsor_id: string
          summary: string
        }
        Update: {
          created_at?: string
          created_by?: string
          happened_at?: string
          id?: string
          kind?: string
          sponsor_id?: string
          summary?: string
        }
        Relationships: [
          {
            foreignKeyName: "sponsor_interactions_sponsor_id_fkey"
            columns: ["sponsor_id"]
            isOneToOne: false
            referencedRelation: "sponsors"
            referencedColumns: ["id"]
          },
        ]
      }
      sponsors: {
        Row: {
          archived_at: string | null
          confidential_notes: string | null
          confirmed_value: number | null
          contact_methods: string | null
          contact_name: string | null
          created_at: string
          created_by: string
          end_date: string | null
          id: string
          nonfinancial_support: string | null
          organization: string
          proposed_value: number | null
          start_date: string | null
          status: string
          updated_at: string
        }
        Insert: {
          archived_at?: string | null
          confidential_notes?: string | null
          confirmed_value?: number | null
          contact_methods?: string | null
          contact_name?: string | null
          created_at?: string
          created_by: string
          end_date?: string | null
          id?: string
          nonfinancial_support?: string | null
          organization: string
          proposed_value?: number | null
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          confidential_notes?: string | null
          confirmed_value?: number | null
          contact_methods?: string | null
          contact_name?: string | null
          created_at?: string
          created_by?: string
          end_date?: string | null
          id?: string
          nonfinancial_support?: string | null
          organization?: string
          proposed_value?: number | null
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      suggestion_files: {
        Row: {
          created_at: string
          id: string
          name: string
          path: string
          suggestion_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          path: string
          suggestion_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          path?: string
          suggestion_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "suggestion_files_suggestion_id_fkey"
            columns: ["suggestion_id"]
            isOneToOne: false
            referencedRelation: "suggestions"
            referencedColumns: ["id"]
          },
        ]
      }
      suggestion_history: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: Json
          id: number
          suggestion_id: string
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details?: Json
          id?: number
          suggestion_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: Json
          id?: number
          suggestion_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "suggestion_history_suggestion_id_fkey"
            columns: ["suggestion_id"]
            isOneToOne: false
            referencedRelation: "suggestions"
            referencedColumns: ["id"]
          },
        ]
      }
      suggestion_secret_hashes: {
        Row: {
          proof_hash: string
          suggestion_id: string
        }
        Insert: {
          proof_hash: string
          suggestion_id: string
        }
        Update: {
          proof_hash?: string
          suggestion_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "suggestion_secret_hashes_suggestion_id_fkey"
            columns: ["suggestion_id"]
            isOneToOne: true
            referencedRelation: "suggestions"
            referencedColumns: ["id"]
          },
        ]
      }
      suggestions: {
        Row: {
          anonymous: boolean
          archived_at: string | null
          created_at: string
          description: string
          id: string
          identified_by: string | null
          revealed_at: string | null
          revealed_by: string | null
          sector_id: number | null
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          anonymous: boolean
          archived_at?: string | null
          created_at?: string
          description: string
          id?: string
          identified_by?: string | null
          revealed_at?: string | null
          revealed_by?: string | null
          sector_id?: number | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          anonymous?: boolean
          archived_at?: string | null
          created_at?: string
          description?: string
          id?: string
          identified_by?: string | null
          revealed_at?: string | null
          revealed_by?: string | null
          sector_id?: number | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "suggestions_identified_by_fkey"
            columns: ["identified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suggestions_revealed_by_fkey"
            columns: ["revealed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suggestions_sector_id_fkey"
            columns: ["sector_id"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["id"]
          },
        ]
      }
      task_collaborations: {
        Row: {
          created_at: string
          decided_at: string | null
          decided_by: string | null
          id: string
          note: string
          requested_by: string
          sector_id: number
          status: string
          task_id: string
        }
        Insert: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          note?: string
          requested_by: string
          sector_id: number
          status?: string
          task_id: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          note?: string
          requested_by?: string
          sector_id?: number
          status?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_collaborations_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_collaborations_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_collaborations_sector_id_fkey"
            columns: ["sector_id"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_collaborations_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      task_comments: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          task_id: string
        }
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          task_id: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_comments_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      task_dependencies: {
        Row: {
          depends_on: string
          task_id: string
        }
        Insert: {
          depends_on: string
          task_id: string
        }
        Update: {
          depends_on?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_dependencies_depends_on_fkey"
            columns: ["depends_on"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_dependencies_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      task_history: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          details: Json
          id: string
          task_id: string
        }
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          details?: Json
          id?: string
          task_id: string
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          details?: Json
          id?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_history_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_history_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      task_items: {
        Row: {
          assignee_id: string | null
          created_at: string
          id: string
          status: string
          task_id: string
          title: string
        }
        Insert: {
          assignee_id?: string | null
          created_at?: string
          id?: string
          status?: string
          task_id: string
          title: string
        }
        Update: {
          assignee_id?: string | null
          created_at?: string
          id?: string
          status?: string
          task_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_items_assignee_id_fkey"
            columns: ["assignee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_items_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      task_participants: {
        Row: {
          joined_at: string
          status: string
          task_id: string
          user_id: string
        }
        Insert: {
          joined_at?: string
          status?: string
          task_id: string
          user_id: string
        }
        Update: {
          joined_at?: string
          status?: string
          task_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_participants_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          archived_at: string | null
          capacity: number | null
          created_at: string
          created_by: string
          description: string
          due_at: string | null
          execution: string
          id: string
          invited_sectors: number[]
          kind: string
          owner_id: string
          priority: string
          recurring: boolean
          sector_id: number
          status: string
          title: string
          updated_at: string
          whole_sector: boolean
        }
        Insert: {
          archived_at?: string | null
          capacity?: number | null
          created_at?: string
          created_by: string
          description?: string
          due_at?: string | null
          execution?: string
          id?: string
          invited_sectors?: number[]
          kind: string
          owner_id: string
          priority?: string
          recurring?: boolean
          sector_id: number
          status?: string
          title: string
          updated_at?: string
          whole_sector?: boolean
        }
        Update: {
          archived_at?: string | null
          capacity?: number | null
          created_at?: string
          created_by?: string
          description?: string
          due_at?: string | null
          execution?: string
          id?: string
          invited_sectors?: number[]
          kind?: string
          owner_id?: string
          priority?: string
          recurring?: boolean
          sector_id?: number
          status?: string
          title?: string
          updated_at?: string
          whole_sector?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "tasks_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_sector_id_fkey"
            columns: ["sector_id"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["id"]
          },
        ]
      }
      team_files: {
        Row: {
          created_at: string
          created_by: string
          id: string
          kind: string
          name: string
          path: string
          record_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string
          id?: string
          kind: string
          name: string
          path: string
          record_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          kind?: string
          name?: string
          path?: string
          record_id?: string
        }
        Relationships: []
      }
      team_settings: {
        Row: {
          id: boolean
          logo_path: string | null
          team_name: string
          updated_at: string
        }
        Insert: {
          id?: boolean
          logo_path?: string | null
          team_name?: string
          updated_at?: string
        }
        Update: {
          id?: boolean
          logo_path?: string | null
          team_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      technical_files: {
        Row: {
          created_at: string
          id: string
          kind: string
          name: string
          path: string
          record_id: string
          uploaded_by: string
        }
        Insert: {
          created_at?: string
          id?: string
          kind: string
          name: string
          path: string
          record_id: string
          uploaded_by?: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          name?: string
          path?: string
          record_id?: string
          uploaded_by?: string
        }
        Relationships: []
      }
      technical_history: {
        Row: {
          action: string
          actor: string | null
          changes: Json
          created_at: string
          id: number
          kind: string
          record_id: string
        }
        Insert: {
          action: string
          actor?: string | null
          changes?: Json
          created_at?: string
          id?: number
          kind: string
          record_id: string
        }
        Update: {
          action?: string
          actor?: string | null
          changes?: Json
          created_at?: string
          id?: number
          kind?: string
          record_id?: string
        }
        Relationships: []
      }
      test_checklists: {
        Row: {
          body: string
          created_at: string
          created_by: string
          id: string
          version: number
        }
        Insert: {
          body: string
          created_at?: string
          created_by: string
          id?: string
          version?: never
        }
        Update: {
          body?: string
          created_at?: string
          created_by?: string
          id?: string
          version?: never
        }
        Relationships: [
          {
            foreignKeyName: "test_checklists_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      test_datasets: {
        Row: {
          columns: Json
          created_at: string
          created_by: string
          filename: string
          id: string
          metadata: Json
          rows: Json
          session_id: string
        }
        Insert: {
          columns: Json
          created_at?: string
          created_by: string
          filename: string
          id?: string
          metadata?: Json
          rows: Json
          session_id: string
        }
        Update: {
          columns?: Json
          created_at?: string
          created_by?: string
          filename?: string
          id?: string
          metadata?: Json
          rows?: Json
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "test_datasets_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "test_datasets_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "test_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      test_documents: {
        Row: {
          id: string
          issued_at: string
          issued_by: string
          partial: boolean
          revision: number
          snapshot: Json
          test_id: string
        }
        Insert: {
          id?: string
          issued_at?: string
          issued_by: string
          partial: boolean
          revision: number
          snapshot: Json
          test_id: string
        }
        Update: {
          id?: string
          issued_at?: string
          issued_by?: string
          partial?: boolean
          revision?: number
          snapshot?: Json
          test_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "test_documents_issued_by_fkey"
            columns: ["issued_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "test_documents_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "tests"
            referencedColumns: ["id"]
          },
        ]
      }
      test_safety_acknowledgments: {
        Row: {
          accepted: boolean
          checklist_id: string
          created_at: string
          id: string
          session_id: string
          user_id: string
        }
        Insert: {
          accepted: boolean
          checklist_id: string
          created_at?: string
          id?: string
          session_id: string
          user_id: string
        }
        Update: {
          accepted?: boolean
          checklist_id?: string
          created_at?: string
          id?: string
          session_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "test_safety_acknowledgments_checklist_id_fkey"
            columns: ["checklist_id"]
            isOneToOne: false
            referencedRelation: "test_checklists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "test_safety_acknowledgments_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "test_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "test_safety_acknowledgments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      test_sector_invitations: {
        Row: {
          created_at: string
          decided_at: string | null
          decided_by: string | null
          id: string
          requested_by: string
          sector_id: number
          session_id: string
          status: string
        }
        Insert: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          requested_by: string
          sector_id: number
          session_id: string
          status?: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          requested_by?: string
          sector_id?: number
          session_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "test_sector_invitations_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "test_sector_invitations_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "test_sector_invitations_sector_id_fkey"
            columns: ["sector_id"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "test_sector_invitations_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "test_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      test_sessions: {
        Row: {
          conditions: string
          created_at: string
          event_id: string
          id: string
          note: string
          results: string
          status: string
          test_id: string
          updated_at: string
        }
        Insert: {
          conditions?: string
          created_at?: string
          event_id: string
          id?: string
          note?: string
          results?: string
          status: string
          test_id: string
          updated_at?: string
        }
        Update: {
          conditions?: string
          created_at?: string
          event_id?: string
          id?: string
          note?: string
          results?: string
          status?: string
          test_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "test_sessions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "agenda_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "test_sessions_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "tests"
            referencedColumns: ["id"]
          },
        ]
      }
      tests: {
        Row: {
          archived_at: string | null
          code: number
          configuration: string
          created_at: string
          created_by: string
          equipment: string
          id: string
          materials: string
          mode: string
          objective: string
          observations: string
          procedure: string
          sector_id: number
          title: string
          type: string
        }
        Insert: {
          archived_at?: string | null
          code?: never
          configuration?: string
          created_at?: string
          created_by: string
          equipment?: string
          id?: string
          materials?: string
          mode: string
          objective: string
          observations?: string
          procedure?: string
          sector_id: number
          title: string
          type: string
        }
        Update: {
          archived_at?: string | null
          code?: never
          configuration?: string
          created_at?: string
          created_by?: string
          equipment?: string
          id?: string
          materials?: string
          mode?: string
          objective?: string
          observations?: string
          procedure?: string
          sector_id?: number
          title?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "tests_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tests_sector_id_fkey"
            columns: ["sector_id"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["id"]
          },
        ]
      }
      training_completions: {
        Row: {
          completed_on: string
          note: string | null
          recorded_at: string
          recorded_by: string
          resource_id: string
          user_id: string
        }
        Insert: {
          completed_on?: string
          note?: string | null
          recorded_at?: string
          recorded_by?: string
          resource_id: string
          user_id: string
        }
        Update: {
          completed_on?: string
          note?: string | null
          recorded_at?: string
          recorded_by?: string
          resource_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "training_completions_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "training_resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_completions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      training_resources: {
        Row: {
          archived_at: string | null
          created_at: string
          created_by: string
          criterion: string | null
          description: string | null
          id: string
          link: string | null
          qualification: string | null
          sector_id: number
          title: string
        }
        Insert: {
          archived_at?: string | null
          created_at?: string
          created_by?: string
          criterion?: string | null
          description?: string | null
          id?: string
          link?: string | null
          qualification?: string | null
          sector_id: number
          title: string
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          created_by?: string
          criterion?: string | null
          description?: string | null
          id?: string
          link?: string | null
          qualification?: string | null
          sector_id?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "training_resources_sector_id_fkey"
            columns: ["sector_id"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["id"]
          },
        ]
      }
      wall_history: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: Json
          id: number
          post_id: string
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details?: Json
          id?: number
          post_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: Json
          id?: number
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wall_history_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "wall_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      wall_posts: {
        Row: {
          archived_at: string | null
          body: string
          created_at: string
          created_by: string
          expires_at: string | null
          id: string
          pinned: boolean
          published_at: string | null
          requested_by: string
          sector_id: number | null
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          archived_at?: string | null
          body: string
          created_at?: string
          created_by: string
          expires_at?: string | null
          id?: string
          pinned?: boolean
          published_at?: string | null
          requested_by: string
          sector_id?: number | null
          status: string
          title: string
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          body?: string
          created_at?: string
          created_by?: string
          expires_at?: string | null
          id?: string
          pinned?: boolean
          published_at?: string | null
          requested_by?: string
          sector_id?: number | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "wall_posts_sector_id_fkey"
            columns: ["sector_id"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      agenda_command: {
        Args: { _action: string; _data?: Json; _event?: string }
        Returns: string
      }
      agenda_file_access: {
        Args: { _name: string; _uid: string; _write?: boolean }
        Returns: boolean
      }
      agenda_manage: {
        Args: { _event: string; _uid: string }
        Returns: boolean
      }
      agenda_visible: {
        Args: { _event: string; _uid: string }
        Returns: boolean
      }
      attendance_command: {
        Args: { _action: string; _data?: Json; _event: string }
        Returns: string
      }
      attendance_visible: {
        Args: { _event: string; _subject: string; _uid: string }
        Returns: boolean
      }
      fee_command: {
        Args: { _action: string; _data: Json; _id: string }
        Returns: string
      }
      is_active_member: { Args: { _uid: string }; Returns: boolean }
      is_admin: { Args: { _uid: string }; Returns: boolean }
      is_captain: { Args: { _uid: string }; Returns: boolean }
      marketing_command: {
        Args: { _action: string; _data: Json; _id: string; _kind: string }
        Returns: string
      }
      purchase_command: {
        Args: { _action: string; _data: Json; _purchase: string }
        Returns: string
      }
      purchase_visible: {
        Args: { _purchase_id: string; _uid: string }
        Returns: boolean
      }
      sponsor_command: {
        Args: { _action: string; _data: Json; _id: string }
        Returns: string
      }
      suggestion_command: {
        Args: { _action: string; _data: Json; _suggestion: string }
        Returns: string
      }
      task_command: {
        Args: { _action: string; _data?: Json; _task?: string }
        Returns: string
      }
      task_execute: { Args: { _task: string; _uid: string }; Returns: boolean }
      task_file_access: {
        Args: { _name: string; _uid: string; _write: boolean }
        Returns: boolean
      }
      task_manage: { Args: { _task: string; _uid: string }; Returns: boolean }
      task_visible: { Args: { _task: string; _uid: string }; Returns: boolean }
      team_file_read: {
        Args: { _kind: string; _record: string; _uid: string }
        Returns: boolean
      }
      team_file_write: {
        Args: { _kind: string; _record: string; _uid: string }
        Returns: boolean
      }
      team_finance: { Args: { _uid: string }; Returns: boolean }
      team_manages: {
        Args: { _sector: number; _uid: string }
        Returns: boolean
      }
      team_marketing: { Args: { _uid: string }; Returns: boolean }
      team_marketing_manager: { Args: { _uid: string }; Returns: boolean }
      team_module: { Args: { _key: string }; Returns: boolean }
      team_role: { Args: { _uid: string }; Returns: string }
      team_sponsor: { Args: { _uid: string }; Returns: boolean }
      tech_any_manager: { Args: { _uid: string }; Returns: boolean }
      tech_can_write: { Args: { _id: string; _kind: string }; Returns: boolean }
      tech_manages: {
        Args: { _sector: number; _uid: string }
        Returns: boolean
      }
      tech_role: { Args: { _uid: string }; Returns: string }
      test_analysis_command: {
        Args: {
          _action: string
          _data?: Json
          _session?: string
          _test: string
        }
        Returns: string
      }
      test_command: {
        Args: {
          _action: string
          _data?: Json
          _session?: string
          _test?: string
        }
        Returns: string
      }
      test_visible: { Args: { _test: string; _uid: string }; Returns: boolean }
      wall_command: {
        Args: { _action: string; _data: Json; _post: string }
        Returns: string
      }
      wall_visible: {
        Args: { _post_id: string; _uid: string }
        Returns: boolean
      }
    }
    Enums: {
      operational_role: "trainee" | "membro" | "gerente" | "capitao"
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
      operational_role: ["trainee", "membro", "gerente", "capitao"],
    },
  },
} as const
