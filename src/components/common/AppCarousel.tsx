// IMPORTS
import { useEffect, useState } from "react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import type { AppCarouselProps } from "@/types/ui";

// The carousel of the whole app: one slide at a time, with previous and next buttons, a counter, the arrow keys and swiping
// CMP
const AppCarousel = ({
  slides,
  startIndex = 0,
  ariaLabel,
  onIndexChange,
}: AppCarouselProps) => {
  // VARS
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(startIndex);

  // NOTE: the counter follows the slide the carousel settles on
  useEffect(() => {
    if (!api) return;

    const handleSelect = () => {
      const index = api.selectedScrollSnap();
      setCurrent(index);
      onIndexChange?.(index);
    };
    api.on("select", handleSelect);

    return () => {
      api.off("select", handleSelect);
    };
  }, [api, onIndexChange]);

  // FUNCTIONS

  // JSX
  return (
    <div className="flex flex-col gap-3">
      <Carousel
        setApi={setApi}
        opts={{ startIndex }}
        aria-label={ariaLabel}
        className="w-full"
      >
        <CarouselContent>
          {slides.map((slide, index) => (
            <CarouselItem
              key={index}
              aria-label={`${index + 1} of ${slides.length}`}
            >
              {slide}
            </CarouselItem>
          ))}
        </CarouselContent>
        {/* NOTE: only more than one slide has something to move to */}
        {slides.length > 1 && (
          <>
            <CarouselPrevious className="left-2" />
            <CarouselNext className="right-2" />
          </>
        )}
      </Carousel>
      {slides.length > 1 && (
        <p className="text-center text-muted-foreground" aria-live="polite">
          {current + 1} / {slides.length}
        </p>
      )}
    </div>
  );
};

export default AppCarousel;
