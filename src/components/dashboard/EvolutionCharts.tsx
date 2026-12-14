import React from "react";
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, Legend, AreaChart, Area
} from 'recharts';
import { TrendingUp, Award, Calendar, BookOpen } from "lucide-react";
import { KidCard, KidCardContent, KidCardHeader, KidCardTitle, KidCardDescription } from "@/components/ui/kid-card";

interface EvolutionChartsProps {
    notas: any[];
    gameScores: any[];
    frequencia: any;
}

export const EvolutionCharts = ({ notas, gameScores, frequencia }: EvolutionChartsProps) => {

    // Format data for chart
    const scoresData = gameScores.map(score => ({
        name: new Date(score.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
        pontuacao: score.score,
        jogo: score.game_name
    })).reverse();

    const notasData = notas.map(nota => ({
        name: new Date(nota.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
        nota: nota.valor,
        max: nota.pontuacao_maxima || 10
    })).reverse();

    return (
        <div className="grid md:grid-cols-2 gap-6">
            {/* Game Performance Evolution */}
            <KidCard>
                <KidCardHeader>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                            <TrendingUp className="w-5 h-5 text-primary-foreground" />
                        </div>
                        <div>
                            <KidCardTitle>Desempenho nos Jogos</KidCardTitle>
                            <KidCardDescription>Evolução das últimas pontuações</KidCardDescription>
                        </div>
                    </div>
                </KidCardHeader>
                <KidCardContent>
                    <div className="h-[250px] w-full pt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={scoresData}>
                                <defs>
                                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" fontSize={10} />
                                <YAxis fontSize={10} />
                                <Tooltip />
                                <Area type="monotone" dataKey="pontuacao" stroke="#8884d8" fillOpacity={1} fill="url(#colorScore)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </KidCardContent>
            </KidCard>

            {/* Academic Performance Evolution */}
            <KidCard>
                <KidCardHeader>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl gradient-secondary flex items-center justify-center">
                            <Award className="w-5 h-5 text-secondary-foreground" />
                        </div>
                        <div>
                            <KidCardTitle>Evolução Escolar</KidCardTitle>
                            <KidCardDescription>Desempenho em atividades e provas</KidCardDescription>
                        </div>
                    </div>
                </KidCardHeader>
                <KidCardContent>
                    <div className="h-[250px] w-full pt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={notasData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" fontSize={10} />
                                <YAxis fontSize={10} domain={[0, 10]} />
                                <Tooltip />
                                <Line type="step" dataKey="nota" stroke="#ff7300" strokeWidth={3} dot={{ r: 4 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </KidCardContent>
            </KidCard>
        </div>
    );
};
