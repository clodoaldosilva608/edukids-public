import React, { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { supabase } from "@/integrations/supabase/client";

interface Props {
  turmaId: string;
  turmaNome: string;
}

interface ChartData {
  atividade: string;
  media: number;
}

export const DesempenhoTurmaChart = ({ turmaId, turmaNome }: Props) => {
  const [data, setData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      // Get atividades for this turma
      const { data: atividades } = await supabase
        .from("atividades")
        .select("id, titulo, pontuacao_maxima")
        .eq("turma_id", turmaId)
        .order("created_at", { ascending: true })
        .limit(10);

      if (!atividades || atividades.length === 0) {
        setLoading(false);
        return;
      }

      const atIds = atividades.map(a => a.id);
      const { data: notasData } = await supabase
        .from("notas")
        .select("atividade_id, valor")
        .in("atividade_id", atIds);

      if (!notasData) {
        setLoading(false);
        return;
      }

      // Calculate averages
      const chartData: ChartData[] = atividades.map(at => {
        const atNotas = notasData.filter(n => n.atividade_id === at.id && n.valor !== null);
        const media = atNotas.length > 0
          ? atNotas.reduce((s, n) => s + (n.valor || 0), 0) / atNotas.length
          : 0;
        return {
          atividade: at.titulo.length > 15 ? at.titulo.slice(0, 15) + "…" : at.titulo,
          media: parseFloat(media.toFixed(1)),
        };
      });

      setData(chartData);
      setLoading(false);
    };
    load();
  }, [turmaId]);

  if (loading) return <p className="text-center text-muted-foreground py-4 text-sm">Carregando...</p>;
  if (data.length === 0) return <p className="text-center text-muted-foreground py-4 text-sm">Sem atividades nesta turma.</p>;

  const getColor = (media: number) => {
    if (media >= 7) return "hsl(var(--primary))";
    if (media >= 5) return "hsl(45 93% 47%)";
    return "hsl(0 84% 60%)";
  };

  return (
    <div>
      <h4 className="font-display font-bold text-foreground mb-3">{turmaNome}</h4>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis dataKey="atividade" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
          <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} domain={[0, 10]} />
          <Tooltip
            contentStyle={{
              background: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "12px",
              fontSize: "12px",
            }}
            formatter={(value: number) => [`${value}`, "Média"]}
          />
          <Bar dataKey="media" radius={[6, 6, 0, 0]}>
            {data.map((entry, i) => (
              <Cell key={i} fill={getColor(entry.media)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
