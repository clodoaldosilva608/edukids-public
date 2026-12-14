import React from "react";
import { Gamepad2, Star } from "lucide-react";

interface GameScore {
    id: string;
    game_name: string;
    score: number;
    created_at: string;
}

interface GameScoresListProps {
    scores: GameScore[];
}

export const GameScoresList = ({ scores }: GameScoresListProps) => {
    if (scores.length === 0) {
        return (
            <p className="text-muted-foreground text-center py-6">
                Nenhuma atividade registrada ainda.
            </p>
        );
    }

    return (
        <div className="space-y-3">
            {scores.map((s) => (
                <div key={s.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/50">
                    <div className="flex items-center gap-3">
                        <Gamepad2 className="w-5 h-5 text-primary" />
                        <div>
                            <p className="font-bold text-foreground text-sm">{s.game_name}</p>
                            <p className="text-xs text-muted-foreground">
                                {new Date(s.created_at).toLocaleDateString("pt-BR")}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-secondary fill-secondary" />
                        <span className="font-bold text-foreground">{s.score}</span>
                    </div>
                </div>
            ))}
        </div>
    );
};
