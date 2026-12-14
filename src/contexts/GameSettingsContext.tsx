import React, { createContext, useContext, useState, useEffect } from "react";

export type VoiceType = "female" | "male" | "child";

interface GameSettings {
    voiceType: VoiceType;
    voiceRate: number;
    isAutoplay: boolean;
    isLocked: boolean; // Screen Lock
}

interface GameSettingsContextType extends GameSettings {
    setVoiceType: (type: VoiceType) => void;
    setVoiceRate: (rate: number) => void;
    setIsAutoplay: (enabled: boolean) => void;
    setIsLocked: (locked: boolean) => void;
}

const GameSettingsContext = createContext<GameSettingsContextType | undefined>(undefined);

export const GameSettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [voiceType, setVoiceType] = useState<VoiceType>(() => {
        return (localStorage.getItem("game_voice_type") as VoiceType) || "female";
    });
    const [voiceRate, setVoiceRate] = useState<number>(() => {
        return parseFloat(localStorage.getItem("game_voice_rate") || "0.85");
    });
    const [isAutoplay, setIsAutoplay] = useState<boolean>(() => {
        return localStorage.getItem("game_autoplay") === "true";
    });
    const [isLocked, setIsLocked] = useState<boolean>(false);

    useEffect(() => {
        localStorage.setItem("game_voice_type", voiceType);
    }, [voiceType]);

    useEffect(() => {
        localStorage.setItem("game_voice_rate", voiceRate.toString());
    }, [voiceRate]);

    useEffect(() => {
        localStorage.setItem("game_autoplay", isAutoplay.toString());
    }, [isAutoplay]);

    const value = {
        voiceType,
        setVoiceType,
        voiceRate,
        setVoiceRate,
        isAutoplay,
        setIsAutoplay,
        isLocked,
        setIsLocked,
    };

    return <GameSettingsContext.Provider value={value}>{children}</GameSettingsContext.Provider>;
};

export const useGameSettings = () => {
    const context = useContext(GameSettingsContext);
    if (context === undefined) {
        throw new Error("useGameSettings must be used within a GameSettingsProvider");
    }
    return context;
};
