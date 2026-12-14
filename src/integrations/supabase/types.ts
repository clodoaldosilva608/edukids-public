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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      alunos: {
        Row: {
          ativo: boolean
          codigo: string | null
          created_at: string
          data_nascimento: string | null
          foto_url: string | null
          id: string
          instituicao_id: string
          nome: string
          observacoes: string | null
          senha_pin: string | null
          turma_id: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          ativo?: boolean
          codigo?: string | null
          created_at?: string
          data_nascimento?: string | null
          foto_url?: string | null
          id?: string
          instituicao_id: string
          nome: string
          observacoes?: string | null
          senha_pin?: string | null
          turma_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          ativo?: boolean
          codigo?: string | null
          created_at?: string
          data_nascimento?: string | null
          foto_url?: string | null
          id?: string
          instituicao_id?: string
          nome?: string
          observacoes?: string | null
          senha_pin?: string | null
          turma_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "alunos_instituicao_id_fkey"
            columns: ["instituicao_id"]
            isOneToOne: false
            referencedRelation: "instituicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alunos_turma_id_fkey"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
        ]
      }
      atividades: {
        Row: {
          created_at: string
          created_by: string | null
          data_entrega: string | null
          descricao: string | null
          disciplina_id: string | null
          id: string
          instituicao_id: string
          pontuacao_maxima: number | null
          titulo: string
          turma_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          data_entrega?: string | null
          descricao?: string | null
          disciplina_id?: string | null
          id?: string
          instituicao_id: string
          pontuacao_maxima?: number | null
          titulo: string
          turma_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          data_entrega?: string | null
          descricao?: string | null
          disciplina_id?: string | null
          id?: string
          instituicao_id?: string
          pontuacao_maxima?: number | null
          titulo?: string
          turma_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "atividades_disciplina_id_fkey"
            columns: ["disciplina_id"]
            isOneToOne: false
            referencedRelation: "disciplinas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "atividades_instituicao_id_fkey"
            columns: ["instituicao_id"]
            isOneToOne: false
            referencedRelation: "instituicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "atividades_turma_id_fkey"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          admin_email: string
          admin_id: string
          created_at: string
          details: Json | null
          id: string
          target_id: string | null
          target_table: string
        }
        Insert: {
          action: string
          admin_email: string
          admin_id: string
          created_at?: string
          details?: Json | null
          id?: string
          target_id?: string | null
          target_table: string
        }
        Update: {
          action?: string
          admin_email?: string
          admin_id?: string
          created_at?: string
          details?: Json | null
          id?: string
          target_id?: string | null
          target_table?: string
        }
        Relationships: []
      }
      avisos: {
        Row: {
          autor_id: string
          conteudo: string
          created_at: string
          id: string
          importante: boolean
          instituicao_id: string
          titulo: string
          turma_id: string | null
        }
        Insert: {
          autor_id: string
          conteudo: string
          created_at?: string
          id?: string
          importante?: boolean
          instituicao_id: string
          titulo: string
          turma_id?: string | null
        }
        Update: {
          autor_id?: string
          conteudo?: string
          created_at?: string
          id?: string
          importante?: boolean
          instituicao_id?: string
          titulo?: string
          turma_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "avisos_instituicao_id_fkey"
            columns: ["instituicao_id"]
            isOneToOne: false
            referencedRelation: "instituicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avisos_turma_id_fkey"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
        ]
      }
      conteudos: {
        Row: {
          created_at: string
          created_by: string | null
          data_publicacao: string
          descricao: string | null
          disciplina_id: string | null
          id: string
          instituicao_id: string
          tipo: Database["public"]["Enums"]["content_type"]
          titulo: string
          turma_id: string
          url: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          data_publicacao?: string
          descricao?: string | null
          disciplina_id?: string | null
          id?: string
          instituicao_id: string
          tipo?: Database["public"]["Enums"]["content_type"]
          titulo: string
          turma_id: string
          url?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          data_publicacao?: string
          descricao?: string | null
          disciplina_id?: string | null
          id?: string
          instituicao_id?: string
          tipo?: Database["public"]["Enums"]["content_type"]
          titulo?: string
          turma_id?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conteudos_disciplina_id_fkey"
            columns: ["disciplina_id"]
            isOneToOne: false
            referencedRelation: "disciplinas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conteudos_instituicao_id_fkey"
            columns: ["instituicao_id"]
            isOneToOne: false
            referencedRelation: "instituicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conteudos_turma_id_fkey"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
        ]
      }
      disciplinas: {
        Row: {
          created_at: string
          descricao: string | null
          icone: string | null
          id: string
          instituicao_id: string
          nome: string
        }
        Insert: {
          created_at?: string
          descricao?: string | null
          icone?: string | null
          id?: string
          instituicao_id: string
          nome: string
        }
        Update: {
          created_at?: string
          descricao?: string | null
          icone?: string | null
          id?: string
          instituicao_id?: string
          nome?: string
        }
        Relationships: [
          {
            foreignKeyName: "disciplinas_instituicao_id_fkey"
            columns: ["instituicao_id"]
            isOneToOne: false
            referencedRelation: "instituicoes"
            referencedColumns: ["id"]
          },
        ]
      }
      eventos_escolares: {
        Row: {
          cor: string | null
          created_at: string
          created_by: string | null
          data_fim: string | null
          data_inicio: string
          descricao: string | null
          id: string
          instituicao_id: string
          tipo: string
          titulo: string
        }
        Insert: {
          cor?: string | null
          created_at?: string
          created_by?: string | null
          data_fim?: string | null
          data_inicio: string
          descricao?: string | null
          id?: string
          instituicao_id: string
          tipo?: string
          titulo: string
        }
        Update: {
          cor?: string | null
          created_at?: string
          created_by?: string | null
          data_fim?: string | null
          data_inicio?: string
          descricao?: string | null
          id?: string
          instituicao_id?: string
          tipo?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "eventos_escolares_instituicao_id_fkey"
            columns: ["instituicao_id"]
            isOneToOne: false
            referencedRelation: "instituicoes"
            referencedColumns: ["id"]
          },
        ]
      }
      frequencias: {
        Row: {
          aluno_id: string
          created_at: string
          data: string
          id: string
          observacao: string | null
          presente: boolean
          registrado_por: string | null
          turma_id: string
        }
        Insert: {
          aluno_id: string
          created_at?: string
          data?: string
          id?: string
          observacao?: string | null
          presente?: boolean
          registrado_por?: string | null
          turma_id: string
        }
        Update: {
          aluno_id?: string
          created_at?: string
          data?: string
          id?: string
          observacao?: string | null
          presente?: boolean
          registrado_por?: string | null
          turma_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "frequencias_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "frequencias_turma_id_fkey"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
        ]
      }
      game_scores: {
        Row: {
          created_at: string
          game_name: string
          id: string
          level: string | null
          moves: number | null
          score: number
          time_seconds: number | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          game_name: string
          id?: string
          level?: string | null
          moves?: number | null
          score?: number
          time_seconds?: number | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          game_name?: string
          id?: string
          level?: string | null
          moves?: number | null
          score?: number
          time_seconds?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
      instituicoes: {
        Row: {
          cnpj: string | null
          codigo: string | null
          created_at: string
          endereco: string | null
          id: string
          logo_url: string | null
          nome: string
          telefone: string | null
          updated_at: string
        }
        Insert: {
          cnpj?: string | null
          codigo?: string | null
          created_at?: string
          endereco?: string | null
          id?: string
          logo_url?: string | null
          nome: string
          telefone?: string | null
          updated_at?: string
        }
        Update: {
          cnpj?: string | null
          codigo?: string | null
          created_at?: string
          endereco?: string | null
          id?: string
          logo_url?: string | null
          nome?: string
          telefone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      master_emails: {
        Row: {
          created_at: string
          email: string
          id: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      mensagens: {
        Row: {
          conteudo: string
          created_at: string
          destinatario_id: string | null
          id: string
          instituicao_id: string
          lida: boolean
          remetente_id: string
          turma_id: string | null
        }
        Insert: {
          conteudo: string
          created_at?: string
          destinatario_id?: string | null
          id?: string
          instituicao_id: string
          lida?: boolean
          remetente_id: string
          turma_id?: string | null
        }
        Update: {
          conteudo?: string
          created_at?: string
          destinatario_id?: string | null
          id?: string
          instituicao_id?: string
          lida?: boolean
          remetente_id?: string
          turma_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mensagens_instituicao_id_fkey"
            columns: ["instituicao_id"]
            isOneToOne: false
            referencedRelation: "instituicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mensagens_turma_id_fkey"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
        ]
      }
      metas_aprendizagem: {
        Row: {
          aluno_id: string
          concluida: boolean
          created_at: string
          created_by: string | null
          descricao: string | null
          id: string
          progresso: number
          titulo: string
          turma_id: string
          updated_at: string
        }
        Insert: {
          aluno_id: string
          concluida?: boolean
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          id?: string
          progresso?: number
          titulo: string
          turma_id: string
          updated_at?: string
        }
        Update: {
          aluno_id?: string
          concluida?: boolean
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          id?: string
          progresso?: number
          titulo?: string
          turma_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "metas_aprendizagem_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "metas_aprendizagem_turma_id_fkey"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
        ]
      }
      notas: {
        Row: {
          aluno_id: string
          atividade_id: string
          avaliador_id: string | null
          created_at: string
          id: string
          observacao: string | null
          updated_at: string
          valor: number | null
        }
        Insert: {
          aluno_id: string
          atividade_id: string
          avaliador_id?: string | null
          created_at?: string
          id?: string
          observacao?: string | null
          updated_at?: string
          valor?: number | null
        }
        Update: {
          aluno_id?: string
          atividade_id?: string
          avaliador_id?: string | null
          created_at?: string
          id?: string
          observacao?: string | null
          updated_at?: string
          valor?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "notas_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notas_atividade_id_fkey"
            columns: ["atividade_id"]
            isOneToOne: false
            referencedRelation: "atividades"
            referencedColumns: ["id"]
          },
        ]
      }
      professor_turma: {
        Row: {
          created_at: string
          id: string
          professor_id: string
          turma_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          professor_id: string
          turma_id: string
        }
        Update: {
          created_at?: string
          id?: string
          professor_id?: string
          turma_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "professor_turma_turma_id_fkey"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          ativo: boolean
          avatar_url: string | null
          created_at: string
          email: string
          id: string
          instituicao_id: string | null
          nome: string
          role: Database["public"]["Enums"]["user_role"]
          telefone: string | null
          updated_at: string
        }
        Insert: {
          ativo?: boolean
          avatar_url?: string | null
          created_at?: string
          email: string
          id: string
          instituicao_id?: string | null
          nome: string
          role?: Database["public"]["Enums"]["user_role"]
          telefone?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          avatar_url?: string | null
          created_at?: string
          email?: string
          id?: string
          instituicao_id?: string | null
          nome?: string
          role?: Database["public"]["Enums"]["user_role"]
          telefone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_instituicao_id_fkey"
            columns: ["instituicao_id"]
            isOneToOne: false
            referencedRelation: "instituicoes"
            referencedColumns: ["id"]
          },
        ]
      }
      responsavel_aluno: {
        Row: {
          aluno_id: string
          created_at: string
          id: string
          parentesco: string
          responsavel_id: string
        }
        Insert: {
          aluno_id: string
          created_at?: string
          id?: string
          parentesco?: string
          responsavel_id: string
        }
        Update: {
          aluno_id?: string
          created_at?: string
          id?: string
          parentesco?: string
          responsavel_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "responsavel_aluno_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
        ]
      }
      solicitacoes_vinculacao: {
        Row: {
          aluno_id: string | null
          codigo_destino: string
          created_at: string
          id: string
          instituicao_id: string | null
          respondido_por: string | null
          solicitante_id: string
          status: string
          tipo: string
          updated_at: string
        }
        Insert: {
          aluno_id?: string | null
          codigo_destino: string
          created_at?: string
          id?: string
          instituicao_id?: string | null
          respondido_por?: string | null
          solicitante_id: string
          status?: string
          tipo: string
          updated_at?: string
        }
        Update: {
          aluno_id?: string | null
          codigo_destino?: string
          created_at?: string
          id?: string
          instituicao_id?: string | null
          respondido_por?: string | null
          solicitante_id?: string
          status?: string
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "solicitacoes_vinculacao_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "solicitacoes_vinculacao_instituicao_id_fkey"
            columns: ["instituicao_id"]
            isOneToOne: false
            referencedRelation: "instituicoes"
            referencedColumns: ["id"]
          },
        ]
      }
      turmas: {
        Row: {
          ano_letivo: number
          ativo: boolean
          created_at: string
          faixa_etaria: string | null
          id: string
          instituicao_id: string
          nome: string
          turno: Database["public"]["Enums"]["turno_type"]
          updated_at: string
        }
        Insert: {
          ano_letivo?: number
          ativo?: boolean
          created_at?: string
          faixa_etaria?: string | null
          id?: string
          instituicao_id: string
          nome: string
          turno?: Database["public"]["Enums"]["turno_type"]
          updated_at?: string
        }
        Update: {
          ano_letivo?: number
          ativo?: boolean
          created_at?: string
          faixa_etaria?: string | null
          id?: string
          instituicao_id?: string
          nome?: string
          turno?: Database["public"]["Enums"]["turno_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "turmas_instituicao_id_fkey"
            columns: ["instituicao_id"]
            isOneToOne: false
            referencedRelation: "instituicoes"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          instituicao_id: string | null
          role: Database["public"]["Enums"]["user_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          instituicao_id?: string | null
          role: Database["public"]["Enums"]["user_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          instituicao_id?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_instituicao_id_fkey"
            columns: ["instituicao_id"]
            isOneToOne: false
            referencedRelation: "instituicoes"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      approve_vinculacao: {
        Args: { p_aprovador_id: string; p_solicitacao_id: string }
        Returns: Json
      }
      generate_short_code: {
        Args: { len?: number; prefix?: string }
        Returns: string
      }
      get_user_instituicao_id: { Args: never; Returns: string }
      has_role: {
        Args: {
          target_role: Database["public"]["Enums"]["user_role"]
          target_user_id: string
        }
        Returns: boolean
      }
      is_instituicao_admin: {
        Args: { target_instituicao_id: string }
        Returns: boolean
      }
      is_master: { Args: never; Returns: boolean }
      is_professor_of_turma: {
        Args: { target_turma_id: string }
        Returns: boolean
      }
      is_responsavel_of_aluno: {
        Args: { target_aluno_id: string }
        Returns: boolean
      }
      reject_vinculacao: {
        Args: { p_aprovador_id: string; p_solicitacao_id: string }
        Returns: Json
      }
      user_belongs_to_instituicao: {
        Args: { target_instituicao_id: string }
        Returns: boolean
      }
    }
    Enums: {
      content_type: "PDF" | "VIDEO" | "LINK" | "IMAGE"
      turno_type: "MANHA" | "TARDE" | "INTEGRAL"
      user_role: "DIRETORIA" | "PROFESSOR" | "ALUNO" | "RESPONSAVEL"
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
      content_type: ["PDF", "VIDEO", "LINK", "IMAGE"],
      turno_type: ["MANHA", "TARDE", "INTEGRAL"],
      user_role: ["DIRETORIA", "PROFESSOR", "ALUNO", "RESPONSAVEL"],
    },
  },
} as const
