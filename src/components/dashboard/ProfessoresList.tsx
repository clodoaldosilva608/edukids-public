import React from "react";

interface Professor {
    id: string;
    nome: string;
    email: string;
}

interface ProfessoresListProps {
    professores: Professor[];
    getProfessorTurmaNames: (id: string) => string;
}

export const ProfessoresList = ({ professores, getProfessorTurmaNames }: ProfessoresListProps) => {
    if (professores.length === 0) {
        return (
            <p className="text-muted-foreground text-center py-6">
                Nenhum professor vinculado.
            </p>
        );
    }

    return (
        <div className="grid sm:grid-cols-2 gap-3">
            {professores.map((p) => {
                const turmaNames = getProfessorTurmaNames(p.id);
                return (
                    <div key={p.id} className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                        <div className="w-10 h-10 rounded-full gradient-accent flex items-center justify-center text-accent-foreground font-bold">
                            {p.nome.charAt(0)}
                        </div>
                        <div className="min-w-0">
                            <p className="font-bold text-foreground text-sm truncate">{p.nome}</p>
                            <p className="text-xs text-muted-foreground truncate">{p.email}</p>
                            {turmaNames && <p className="text-xs text-primary font-bold truncate">📚 {turmaNames}</p>}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};
