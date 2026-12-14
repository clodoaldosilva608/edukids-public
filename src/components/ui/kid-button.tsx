import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

const kidButtonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-display font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 active:scale-95 [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "gradient-primary text-primary-foreground shadow-elevated hover:shadow-glow hover:-translate-y-0.5",
        secondary:
          "gradient-secondary text-secondary-foreground shadow-card hover:shadow-elevated hover:-translate-y-0.5",
        accent:
          "gradient-accent text-accent-foreground shadow-card hover:shadow-elevated hover:-translate-y-0.5",
        coral:
          "gradient-coral text-primary-foreground shadow-card hover:shadow-elevated hover:-translate-y-0.5",
        lavender:
          "gradient-lavender text-primary-foreground shadow-card hover:shadow-elevated hover:-translate-y-0.5",
        outline:
          "border-2 border-primary bg-card text-primary hover:bg-primary hover:text-primary-foreground shadow-soft",
        ghost:
          "hover:bg-muted text-foreground",
        soft:
          "bg-muted text-foreground hover:bg-muted/80 shadow-soft",
      },
      size: {
        sm: "h-10 rounded-xl px-4 text-sm",
        md: "h-12 rounded-2xl px-6 text-base",
        lg: "h-14 rounded-2xl px-8 text-lg",
        xl: "h-16 rounded-3xl px-10 text-xl",
        icon: "h-12 w-12 rounded-2xl",
        "icon-lg": "h-16 w-16 rounded-3xl",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface KidButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof kidButtonVariants> {
  asChild?: boolean;
  isLoading?: boolean;
  loadingText?: string;
}

const KidButton = React.forwardRef<HTMLButtonElement, KidButtonProps>(
  ({ className, variant, size, asChild = false, isLoading = false, loadingText, children, disabled, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    
    return (
      <Comp
        className={cn(kidButtonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || isLoading}
        aria-busy={isLoading}
        {...props}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
            <span>{loadingText || "Carregando..."}</span>
          </>
        ) : (
          children
        )}
      </Comp>
    );
  }
);
KidButton.displayName = "KidButton";

export { KidButton, kidButtonVariants };
