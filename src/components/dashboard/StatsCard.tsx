import React from "react";
import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import { KidCard } from "@/components/ui/kid-card";

interface StatsCardProps {
    icon: LucideIcon;
    label: string;
    count: number;
    gradient: string;
}

export const StatsCard = ({ icon: Icon, label, count, gradient }: StatsCardProps) => (
    <KidCard key={label}>
        <div className="flex flex-col items-center text-center">
            <div className={`w-12 h-12 rounded-2xl ${gradient} flex items-center justify-center mb-2`}>
                <Icon className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-foreground text-sm">{label}</span>
            <span className="text-2xl font-bold text-primary">{count}</span>
        </div>
    </KidCard>
);
