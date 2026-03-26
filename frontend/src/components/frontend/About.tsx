import { useLanguage } from "@/contexts/LanguageContext";
import { useInView } from "@/hooks/useInView";

const About = () => {
  const { t } = useLanguage();
  const { ref, isInView } = useInView<HTMLDivElement>({ threshold: 0.2 });

  return (
    <section id="about" className="py-16 sm:py-24 container max-w-5xl px-4 sm:px-6 scroll-mt-16">
      <div className="border-t border-border pt-16">
        <p className="text-sm sm:text-base font-semibold tracking-widest uppercase text-muted-foreground mb-8">{t.about.title}</p>
        <div
          ref={ref}
          className={`grid md:grid-cols-[1fr,220px] gap-12 items-center transition-all duration-700 transform ${
            isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          }`}
        >
          <p
            className="text-foreground leading-relaxed text-base"
            dangerouslySetInnerHTML={{ __html: t.about.text }}
          />
          <div className="w-full aspect-[4/5] mx-auto md:mx-0">
            <img
              src="/pfp.svg"
              alt="Koustav"
              className="w-full h-full object-cover rounded-lg shadow-md"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
