import React from "react";
import { CheckCircle2, XCircle, Clock } from "lucide-react";
import { KidButton } from "@/components/ui/kid-button";

interface Solicitacao {
  id: string;
  status: string;
  tipo: string;
  codigo_destino: string;
  created_at: string;
  solicitante_nome?: string;
  solicitante_email?: string;
}

interface SolicitacoesTableProps {
  solicitacoes: Solicitacao[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

export const SolicitacoesTable = ({ solicitacoes, onApprove, onReject }: SolicitacoesTableProps) => {
  if (solicitacoes.length === 0) {
    return <p className="text-muted-foreground text-center py-6">Nenhuma solicitação ainda.</p>;
  }

  const pendentes = solicitacoes.filter((s) => s.status === "pendente");
  const resolvidas = solicitacoes.filter((s) => s.status !== "pendente");

  return (
    <div className="space-y-4">
      {pendentes.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> Pendentes ({pendentes.length})
          </p>
          {pendentes.map((sol) => (
            <SolicitacaoItem key={sol.id} sol={sol} onApprove={onApprove} onReject={onReject} />
          ))}
        </div>
      )}
      {resolvidas.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Resolvidas</p>
          {resolvidas.slice(0, 5).map((sol) => (
            <SolicitacaoItem key={sol.id} sol={sol} onApprove={onApprove} onReject={onReject} />
          ))}
          {resolvidas.length > 5 && (
            <p className="text-xs text-muted-foreground text-center">
              +{resolvidas.length - 5} anteriores
            </p>
          )}
        </div>
      )}
    </div>
  );
};

const SolicitacaoItem = ({
  sol,
  onApprove,
  onReject,
}: {
  sol: SolicitacoesTableProps["solicitacoes"][0];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}) => {
  const isProfessor = sol.tipo === "professor_escola";
  const displayName = sol.solicitante_nome || sol.codigo_destino;

  return (
    <div className="flex items-center gap-3 p-4 rounded-2xl bg-muted/50">
      <div
        className={`w-10 h-10 rounded-full flex items-center justify-center text-primary-foreground font-bold text-sm ${
          isProfessor ? "gradient-lavender" : "gradient-coral"
        }`}
      >
        {isProfessor ? "P" : "R"}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-foreground text-sm truncate">{displayName}</p>
        <p className="text-xs text-muted-foreground truncate">
          {isProfessor ? "Professor" : "Responsável"}
          {sol.solicitante_email && ` • ${sol.solicitante_email}`}
          {" • "}
          {new Date(sol.created_at).toLocaleDateString("pt-BR")}
        </p>
      </div>
      {sol.status === "pendente" ? (
        <div className="flex gap-2 shrink-0">
          <KidButton variant="accent" size="sm" onClick={() => onApprove(sol.id)}>
            <CheckCircle2 className="w-4 h-4" />
            <span className="hidden sm:inline">Aprovar</span>
          </KidButton>
          <KidButton variant="ghost" size="sm" onClick={() => onReject(sol.id)}>
            <XCircle className="w-4 h-4 text-destructive" />
          </KidButton>
        </div>
      ) : (
        <span
          className={`text-xs font-bold px-2 py-1 rounded-full shrink-0 ${
            sol.status === "aprovada"
              ? "bg-accent/20 text-accent"
              : "bg-destructive/20 text-destructive"
          }`}
        >
          {sol.status === "aprovada" ? "Aprovada" : "Rejeitada"}
        </span>
      )}
    </div>
  );
};
