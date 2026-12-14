import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const kidCardVariants = cva(
  "rounded-3xl transition-all duration-300 overflow-hidden",
  {
    variants: {
      variant: {
        default: "bg-card shadow-card hover:shadow-elevated hover:-translate-y-1",
        flat: "bg-card border-2 border-border",
        gradient: "gradient-hero shadow-card",
        primary: "gradient-primary text-primary-foreground shadow-elevated",
        secondary: "gradient-secondary text-secondary-foreground shadow-card",
        accent: "gradient-accent text-accent-foreground shadow-card",
      },
      padding: {
        none: "p-0",
        sm: "p-4",
        md: "p-6",
        lg: "p-8",
      },
    },
    defaultVariants: {
      variant: "default",
      padding: "md",
    },
  }
);

export interface KidCardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof kidCardVariants> {}

const KidCard = React.forwardRef<HTMLDivElement, KidCardProps>(
  ({ className, variant, padding, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(kidCardVariants({ variant, padding, className }))}
        {...props}
      />
    );
  }
);
KidCard.displayName = "KidCard";

const KidCardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-2", className)}
    {...props}
  />
));
KidCardHeader.displayName = "KidCardHeader";

const KidCardTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn("font-display text-2xl font-bold leading-tight", className)}
    {...props}
  />
));
KidCardTitle.displayName = "KidCardTitle";

const KidCardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-muted-foreground font-body", className)}
    {...props}
  />
));
KidCardDescription.displayName = "KidCardDescription";

const KidCardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("pt-4", className)} {...props} />
));
KidCardContent.displayName = "KidCardContent";

export { KidCard, KidCardHeader, KidCardTitle, KidCardDescription, KidCardContent, kidCardVariants };
