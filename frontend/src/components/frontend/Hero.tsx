import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";

const Hero = () => {
  const { t } = useLanguage();
  const { theme } = useTheme();

  return (
    <section className="min-h-[85vh] flex flex-col justify-center items-center text-center container max-w-5xl px-4 sm:px-6">
      <div className="transition-all duration-300 hover:filter hover:drop-shadow-[0_0_20px_rgba(59,130,246,0.7)]">
        <img
          src={theme === 'dark' ? "/logo_dark.svg" : "/logo_bright.svg"}
          alt="Classes by Koustav"
          className="w-[34.27rem] h-[34.27rem] sm:w-[41.89rem] sm:h-[41.89rem] mb-8 object-contain"
        />
      </div>
      <h1
        className="text-4xl md:text-5xl lg:text-6xl font-light leading-snug tracking-tight text-foreground mb-4"
        dangerouslySetInnerHTML={{ __html: t.hero.title }}
      />
      <p className="text-2xl md:text-3xl text-muted-foreground mb-3">{t.hero.subtitle}</p>
      <p
        className="text-xl md:text-2xl text-muted-foreground leading-relaxed max-w-2xl mb-10"
        dangerouslySetInnerHTML={{ __html: t.hero.description }}
      />
      <div>
        <a
          href="#contact"
          className="inline-block border border-foreground text-foreground text-base md:text-lg tracking-wide px-8 py-4 hover:bg-foreground hover:text-background transition-colors duration-200"
        >
          {t.hero.cta}
        </a>
      </div>
    </section>
  );
};

export default Hero;