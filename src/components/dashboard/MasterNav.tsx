import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Building2, GraduationCap, Users, School, ChevronDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { checkIsMaster } from "@/hooks/useMasterCheck";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Instituicao {
  id: string;
  nome: string;
  codigo: string | null;
}

interface MasterNavProps {
  onInstituicaoChange?: (id: string) => void;
  currentInstituicaoId?: string | null;
}

const NAV_ITEMS = [
  { path: "/dashboard/escola", label: "Escola", icon: Building2, emoji: "🏫" },
  { path: "/dashboard/professor", label: "Professor", icon: GraduationCap, emoji: "👨‍🏫" },
  { path: "/dashboard/pais", label: "Pais", icon: Users, emoji: "👨‍👩‍👧" },
];

export const MasterNav = ({ onInstituicaoChange, currentInstituicaoId }: MasterNavProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMaster, setIsMaster] = useState(false);
  const [instituicoes, setInstituicoes] = useState<Instituicao[]>([]);
  const [selectedInst, setSelectedInst] = useState<Instituicao | null>(null);

  useEffect(() => {
    const check = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return;
      const master = await checkIsMaster(session.user.email);
      setIsMaster(master);

      if (master) {
        const { data } = await supabase
          .from("instituicoes")
          .select("id, nome, codigo")
          .order("nome");
        if (data) {
          setInstituicoes(data);
          const current = data.find(i => i.id === currentInstituicaoId) || data[0];
          if (current) setSelectedInst(current);
        }
      }
    };
    check();
  }, [currentInstituicaoId]);

  if (!isMaster) return null;

  const handleInstChange = (inst: Instituicao) => {
    setSelectedInst(inst);
    onInstituicaoChange?.(inst.id);
  };

  return (
    <div className="bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 border-b border-border">
      <div className="container mx-auto px-4 py-2 flex items-center justify-between gap-3">
        {/* Dashboard switcher */}
        <div className="flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                <span className="text-base">{item.emoji}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Institution selector */}
        {instituicoes.length > 1 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted hover:bg-muted/80 text-sm font-medium transition-colors">
                <School className="w-4 h-4 text-primary" />
                <span className="max-w-[120px] sm:max-w-[200px] truncate">
                  {selectedInst?.nome || "Selecionar escola"}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuLabel>Trocar Instituição</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {instituicoes.map((inst) => (
                <DropdownMenuItem
                  key={inst.id}
                  onClick={() => handleInstChange(inst)}
                  className={inst.id === selectedInst?.id ? "bg-primary/10 font-semibold" : ""}
                >
                  <School className="w-4 h-4 mr-2" />
                  <span className="truncate">{inst.nome}</span>
                  {inst.codigo && (
                    <span className="ml-auto text-xs text-muted-foreground font-mono">{inst.codigo}</span>
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {instituicoes.length <= 1 && selectedInst && (
          <span className="text-xs text-muted-foreground font-mono bg-muted px-2 py-1 rounded-full">
            {selectedInst.codigo || selectedInst.nome}
          </span>
        )}
      </div>
    </div>
  );
};
