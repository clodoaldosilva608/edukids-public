import React, { useState } from "react";
import { Settings, Volume2, Play, Lock, Unlock, X, ChevronRight, ChevronLeft, FastForward } from "lucide-react";
import { KidButton } from "@/components/ui/kid-button";
import { KidCard } from "@/components/ui/kid-card";
import { useGameSettings, VoiceType } from "@/contexts/GameSettingsContext";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { motion, AnimatePresence } from "framer-motion";

export const GameSettingsPanel = () => {
    const {
        voiceType, setVoiceType,
        voiceRate, setVoiceRate,
        isAutoplay, setIsAutoplay,
        isLocked, setIsLocked
    } = useGameSettings();

    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogTrigger asChild>
                    <KidButton variant="soft" size="sm" className="fixed bottom-4 right-4 z-50 shadow-lg">
                        <Settings className="w-5 h-5 mr-2" /> Opções
                    </KidButton>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md rounded-3xl">
                    <DialogHeader>
                        <DialogTitle className="font-display text-2xl flex items-center gap-2">
                            <Settings className="w-6 h-6 text-primary" /> Configurações do Jogo
                        </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-6 py-4">
                        {/* Voice Type */}
                        <div className="space-y-3">
                            <Label className="font-display font-bold text-lg flex items-center gap-2">
                                <Volume2 className="w-5 h-5 text-secondary" /> Voz da Dublagem
                            </Label>
                            <div className="grid grid-cols-3 gap-2">
                                {(["female", "male", "child"] as VoiceType[]).map((type) => (
                                    <KidButton
                                        key={type}
                                        variant={voiceType === type ? "primary" : "outline"}
                                        size="sm"
                                        onClick={() => setVoiceType(type)}
                                        className="capitalize text-sm"
                                    >
                                        {type === "female" ? "Feminina" : type === "male" ? "Masculina" : "Infantil"}
                                    </KidButton>
                                ))}
                            </div>
                        </div>

                        {/* Voice Rate */}
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <Label className="font-display font-bold text-lg flex items-center gap-2">
                                    <FastForward className="w-5 h-5 text-accent" /> Velocidade da Voz
                                </Label>
                                <span className="font-mono font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-lg text-sm">
                                    {voiceRate.toFixed(2)}x
                                </span>
                            </div>
                            <Slider
                                value={[voiceRate]}
                                min={0.5}
                                max={1.5}
                                step={0.05}
                                onValueChange={([val]) => setVoiceRate(val)}
                                className="py-4"
                            />
                        </div>

                        {/* Autoplay */}
                        <div className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl border-2 border-dashed border-muted">
                            <div className="space-y-0.5">
                                <Label className="font-display font-bold text-lg flex items-center gap-2">
                                    <Play className="w-5 h-5 text-green-500" /> Play Automático
                                </Label>
                                <p className="text-xs text-muted-foreground">O jogo passa para a próxima fase sozinho</p>
                            </div>
                            <Switch checked={isAutoplay} onCheckedChange={setIsAutoplay} />
                        </div>

                        {/* Screen Lock */}
                        <div className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl border-2 border-dashed border-muted">
                            <div className="space-y-0.5">
                                <Label className="font-display font-bold text-lg flex items-center gap-2">
                                    <Lock className="w-5 h-5 text-coral" /> Trava de Tela
                                </Label>
                                <p className="text-xs text-muted-foreground">Evita que a criança saia do jogo por engano</p>
                            </div>
                            <Switch checked={isLocked} onCheckedChange={setIsLocked} />
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Screen Lock Overlay */}
            <AnimatePresence>
                {isLocked && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-black/20 backdrop-blur-[2px] pointer-events-none flex flex-col items-center justify-start pt-20"
                    >
                        <div className="bg-white/90 backdrop-blur-md px-6 py-4 rounded-3xl shadow-2xl border-4 border-coral flex items-center gap-4 pointer-events-auto animate-bounce-soft">
                            <div className="w-12 h-12 bg-coral/20 rounded-2xl flex items-center justify-center">
                                <Lock className="w-6 h-6 text-coral" />
                            </div>
                            <div>
                                <p className="font-display font-bold text-foreground">Tela Travada</p>
                                <p className="text-sm text-muted-foreground">Segure o botão para destravar</p>
                            </div>
                            <KidButton
                                variant="coral"
                                className="ml-4"
                                onMouseDown={() => {
                                    const timer = setTimeout(() => setIsLocked(false), 3000);
                                    (window as any)._lockTimer = timer;
                                }}
                                onMouseUp={() => clearTimeout((window as any)._lockTimer)}
                                onMouseLeave={() => clearTimeout((window as any)._lockTimer)}
                                onTouchStart={() => {
                                    const timer = setTimeout(() => setIsLocked(false), 3000);
                                    (window as any)._lockTimer = timer;
                                }}
                                onTouchEnd={() => clearTimeout((window as any)._lockTimer)}
                            >
                                Destravar (3s)
                            </KidButton>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};
