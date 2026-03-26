import { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useInView } from "@/hooks/useInView";

const folderName = "WHAT MAKES THIS DIFFERENT";
const imageFilenames = [
  "Concept-first teaching.png",
  "Young relatable tutor.png",
  "Engineering-trained logic.png",
  "Up-to-date methods.png",
];

const Differentiators = () => {
  const { t } = useLanguage();
  const { ref, isInView } = useInView<HTMLDivElement>({ threshold: 0.2 });
  const folderPath = `/${encodeURIComponent(folderName)}`;

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [animationDirection, setAnimationDirection] = useState<"left" | "right" | "up" | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const goPrev = () => {
    if (animating) return;
    const newIndex = selectedIndex === 0 ? imageFilenames.length - 1 : selectedIndex - 1;
    setAnimationDirection("left");
    triggerAnimation(() => setSelectedIndex(newIndex));
  };

  const goNext = () => {
    if (animating) return;
    const newIndex = selectedIndex === imageFilenames.length - 1 ? 0 : selectedIndex + 1;
    setAnimationDirection("right");
    triggerAnimation(() => setSelectedIndex(newIndex));
  };

  const goToIndex = (idx: number) => {
    if (animating || idx === selectedIndex) return;
    setAnimationDirection("up");
    triggerAnimation(() => setSelectedIndex(idx));
  };

  const triggerAnimation = (update: () => void) => {
    setAnimating(true);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    update();
    timeoutRef.current = setTimeout(() => {
      setAnimating(false);
      setAnimationDirection(null);
    }, 300);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const getAnimationClass = () => {
    if (!animating) return "opacity-100 translate-x-0 translate-y-0";
    switch (animationDirection) {
      case "left":
        return "opacity-0 -translate-x-8";
      case "right":
        return "opacity-0 translate-x-8";
      case "up":
        return "opacity-0 translate-y-8";
      default:
        return "opacity-0";
    }
  };

  const mainImagePath = `${folderPath}/${encodeURIComponent(imageFilenames[selectedIndex])}`;

  return (
    <section className="py-16 sm:py-24 container max-w-5xl px-4 sm:px-6">
      <div className="border-t border-border pt-16">
        <p className="text-sm sm:text-base font-semibold tracking-widest uppercase text-muted-foreground mb-8">
          {t.differentiators.title}
        </p>

        <div
          ref={ref}
          className={`transition-all duration-700 transform ${
            isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          }`}
        >
          {/* Main image container */}
          <div className="relative flex items-center justify-center p-8 border border-border rounded-lg transition-all duration-300 hover:shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:border-blue-400 hover:-translate-y-1 cursor-default mb-6 overflow-hidden">
            <img
              key={selectedIndex} // force re-render to trigger animation
              src={mainImagePath}
              alt={imageFilenames[selectedIndex].replace(".png", "")}
              className={`w-full h-auto object-contain transition-all duration-300 ${getAnimationClass()}`}
              style={{ maxHeight: "500px" }}
            />
            <button
              onClick={goPrev}
              disabled={animating}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-background/80 backdrop-blur-sm text-foreground p-2 rounded-full border border-border hover:bg-accent hover:text-white transition-all duration-200 focus:outline-none disabled:opacity-50"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={goNext}
              disabled={animating}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-background/80 backdrop-blur-sm text-foreground p-2 rounded-full border border-border hover:bg-accent hover:text-white transition-all duration-200 focus:outline-none disabled:opacity-50"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Thumbnails row */}
          <div className="flex flex-wrap justify-center gap-4">
            {imageFilenames.map((filename, idx) => {
              const thumbPath = `${folderPath}/${encodeURIComponent(filename)}`;
              return (
                <button
                  key={idx}
                  onClick={() => goToIndex(idx)}
                  disabled={animating}
                  className={`flex-shrink-0 w-24 h-24 p-1 border-2 rounded-lg transition-all duration-200 hover:scale-105 ${
                    selectedIndex === idx
                      ? "border-blue-400 shadow-[0_0_8px_rgba(59,130,246,0.5)]"
                      : "border-border hover:border-blue-300"
                  } disabled:opacity-50`}
                >
                  <img
                    src={thumbPath}
                    alt={filename.replace(".png", "")}
                    className="w-full h-full object-contain"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Differentiators;