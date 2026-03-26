import { useLanguage } from "@/contexts/LanguageContext";
import { useInView } from "@/hooks/useInView";

const Footer = () => {
  const { t } = useLanguage();
  const { ref, isInView } = useInView<HTMLDivElement>({ threshold: 0.2 });

  return (
    <footer className="py-10 container max-w-5xl px-4 sm:px-6">
      <div
        ref={ref}
        className={`border-t border-border pt-8 flex flex-col sm:flex-row justify-between items-center gap-2 text-muted-foreground text-xs tracking-wide transition-all duration-700 transform ${
          isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}
      >
        <span>{t.footer.copyright}</span>
        <a
          href="https://www.youtube.com/@ClassesbyKoustav"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-foreground transition-colors"
        >
          {t.footer.youtube}
        </a>
      </div>
    </footer>
  );
};

export default Footer;
