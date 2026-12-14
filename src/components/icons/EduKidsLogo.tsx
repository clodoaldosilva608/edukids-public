import React from "react";

interface EduKidsLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

const sizeMap = {
  sm: "h-8",
  md: "h-12",
  lg: "h-16",
  xl: "h-24",
};

export const EduKidsLogo: React.FC<EduKidsLogoProps> = ({ className = "", size = "md" }) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <img 
        src="/pwa-192x192.png" 
        alt="EduKids Mascote" 
        className={`${sizeMap[size]} w-auto`}
      />
      <span className={`font-display font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent ${
        size === "sm" ? "text-xl" : size === "md" ? "text-2xl" : size === "lg" ? "text-3xl" : "text-4xl"
      }`}>
        EduKids
      </span>
    </div>
  );
};
