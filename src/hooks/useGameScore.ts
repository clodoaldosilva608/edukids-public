import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";

interface GameScore {
  game_name: string;
  score: number;
  level?: string;
  time_seconds?: number;
  moves?: number;
}

export const useGameScore = () => {
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const getUser = async () => {
      // First try Supabase Auth
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
      } else {
        // Otherwise, try local student session
        const alunoSession = localStorage.getItem("aluno_session");
        if (alunoSession) {
          try {
            const { id } = JSON.parse(alunoSession);
            if (id) setUserId(id);
          } catch (e) {
            console.error("Error parsing aluno_session:", e);
          }
        }
      }
    };

    getUser();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUserId(session?.user?.id || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const saveScore = async (scoreData: GameScore) => {
    if (!userId) return null;

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("game_scores")
        .insert({
          user_id: userId,
          game_name: scoreData.game_name,
          score: scoreData.score,
          level: scoreData.level,
          time_seconds: scoreData.time_seconds,
          moves: scoreData.moves,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Error saving score:", error);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const getTopScores = async (gameName: string, limit = 10) => {
    try {
      const { data, error } = await supabase
        .from("game_scores")
        .select("*")
        .eq("game_name", gameName)
        .order("score", { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Error fetching scores:", error);
      return [];
    }
  };

  const getUserBestScore = async (gameName: string) => {
    if (!userId) return null;

    try {
      const { data, error } = await supabase
        .from("game_scores")
        .select("*")
        .eq("game_name", gameName)
        .eq("user_id", userId)
        .order("score", { ascending: false })
        .limit(1)
        .single();

      if (error && error.code !== "PGRST116") throw error;
      return data;
    } catch (error) {
      console.error("Error fetching best score:", error);
      return null;
    }
  };

  return {
    userId,
    isLoading,
    saveScore,
    getTopScores,
    getUserBestScore,
  };
};
