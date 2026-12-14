import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { KidButton } from "@/components/ui/kid-button";
import { KidCard, KidCardHeader, KidCardTitle, KidCardDescription } from "@/components/ui/kid-card";

interface Game {
  emoji: string;
  title: string;
  description: string;
  gradient: string;
  path: string;
}

interface GamesCarouselProps {
  games: Game[];
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: "easeOut" as const,
    },
  },
};

export const GamesCarousel = ({ games }: GamesCarouselProps) => {
  return (
    <div>
      {/* Hint text */}
      <div className="flex items-center justify-center gap-2 mb-4 text-muted-foreground">
        <ChevronLeft className="w-4 h-4 animate-pulse" />
        <span className="text-sm font-medium">Deslize para ver mais jogos</span>
        <ChevronRight className="w-4 h-4 animate-pulse" />
      </div>

      <Carousel
        opts={{
          align: "start",
          loop: true,
        }}
        className="w-full"
      >
        <CarouselContent className="-ml-2 md:-ml-4">
          {games.map((game) => (
            <CarouselItem 
              key={game.title} 
              className="pl-2 md:pl-4 basis-[80%] sm:basis-1/2 lg:basis-1/3 xl:basis-1/4"
            >
              <motion.div variants={itemVariants}>
                <Link to={game.path}>
                  <KidCard className="h-full group cursor-pointer hover:shadow-glow transition-all duration-300">
                    <KidCardHeader className="text-center">
                      <motion.div
                        whileHover={{ scale: 1.2, rotate: [0, -10, 10, 0] }}
                        transition={{ duration: 0.3 }}
                        className="text-6xl mb-4"
                        role="img"
                        aria-label={game.title}
                      >
                        {game.emoji}
                      </motion.div>
                      <KidCardTitle className="text-xl">{game.title}</KidCardTitle>
                      <KidCardDescription>{game.description}</KidCardDescription>
                      <div className="mt-4">
                        <KidButton 
                          variant="primary" 
                          size="sm" 
                          className="w-full"
                          aria-label={`Jogar ${game.title}`}
                        >
                          Jogar Agora
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </KidButton>
                      </div>
                    </KidCardHeader>
                  </KidCard>
                </Link>
              </motion.div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious 
          className="-left-4 lg:-left-6 bg-card border-border hover:bg-muted"
          aria-label="Ver jogos anteriores"
        />
        <CarouselNext 
          className="-right-4 lg:-right-6 bg-card border-border hover:bg-muted"
          aria-label="Ver próximos jogos"
        />
      </Carousel>

      {/* Scroll indicator dots */}
      <div className="flex justify-center gap-1.5 mt-6">
        {games.map((game, i) => (
          <div
            key={game.title}
            className={`w-2 h-2 rounded-full transition-all ${
              i === 0 ? "bg-primary w-4" : "bg-muted-foreground/30"
            }`}
          />
        ))}
      </div>
    </div>
  );
};
