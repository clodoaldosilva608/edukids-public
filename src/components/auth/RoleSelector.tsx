import React from "react";
import { motion } from "framer-motion";
import { Building2, GraduationCap, Users } from "lucide-react";

export type UserRole = "DIRETORIA" | "PROFESSOR" | "RESPONSAVEL";

interface RoleSelectorProps {
  selectedRole: UserRole | null;
  onSelect: (role: UserRole) => void;
}

const roles = [
  {
    value: "DIRETORIA" as const,
    label: "Escola",
    icon: Building2,
    description: "Cadastre sua escola e gerencie a instituição",
    gradient: "gradient-primary",
  },
  {
    value: "PROFESSOR" as const,
    label: "Professor(a)",
    icon: GraduationCap,
    description: "Vincule-se a uma escola e gerencie turmas",
    gradient: "gradient-accent",
  },
  {
    value: "RESPONSAVEL" as const,
    label: "Pai/Responsável",
    icon: Users,
    description: "Acompanhe o desenvolvimento do seu filho",
    gradient: "gradient-secondary",
  },
];

export const RoleSelector = ({ selectedRole, onSelect }: RoleSelectorProps) => {
  return (
    <div className="space-y-3">
      <p className="font-display font-bold text-center text-lg mb-4">
        Como você usará a EduKids?
      </p>
      <div className="grid gap-3">
        {roles.map((role) => {
          const isSelected = selectedRole === role.value;
          return (
            <motion.button
              key={role.value}
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelect(role.value)}
              className={`w-full p-4 rounded-2xl border-2 transition-all duration-200 text-left flex items-center gap-4 ${
                isSelected
                  ? "border-primary bg-primary/5 shadow-soft"
                  : "border-border hover:border-primary/30"
              }`}
            >
              <div
                className={`w-12 h-12 rounded-xl ${role.gradient} flex items-center justify-center flex-shrink-0 ${
                  isSelected ? "scale-110" : ""
                } transition-transform`}
              >
                <role.icon className="w-6 h-6 text-primary-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-display font-bold text-foreground">{role.label}</p>
                <p className="text-sm text-muted-foreground truncate">{role.description}</p>
              </div>
              <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                  isSelected ? "border-primary bg-primary" : "border-muted-foreground/30"
                }`}
              >
                {isSelected && <div className="w-2 h-2 rounded-full bg-primary-foreground" />}
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
