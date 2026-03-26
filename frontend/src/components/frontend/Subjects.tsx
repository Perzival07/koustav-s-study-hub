import { useState } from "react";
import { Monitor, Calculator, FlaskConical, Dna, Languages, Info } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useInView } from "@/hooks/useInView";
import SubjectModal from "./SubjectModal";

// Icons in the same order as the subjects in translation files
const subjectIcons = [
  Languages,      // English
  Calculator,     // Mathematics
  Monitor,        // Computer Science
  FlaskConical,   // Physics
  FlaskConical,   // Chemistry
  Dna,            // Biology
];

const Subjects = () => {
  const { t } = useLanguage();
  const { ref, isInView } = useInView<HTMLDivElement>({ threshold: 0.2 });
  const subjectsData = t.subjects.items;
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<typeof subjectsData[0] | null>(null);

  const openModal = (subject: typeof subjectsData[0]) => {
    setSelectedSubject(subject);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedSubject(null);
  };

  return (
    <>
      <section id="subjects" className="py-16 sm:py-24 container max-w-5xl px-4 sm:px-6 scroll-mt-16">
        <h2 className="text-2xl md:text-3xl font-semibold text-foreground mb-2">
          {t.subjects.title}
        </h2>
        
        {/* Hint for users */}
        <p className="text-sm text-muted-foreground mb-6 flex items-center gap-1.5">
          <Info className="w-4 h-4" />
          <span>{t.subjects.hint}</span>
        </p>

        <div
          ref={ref}
          className={`grid sm:grid-cols-2 lg:grid-cols-3 gap-5 transition-all duration-700 transform ${
            isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          }`}
        >
          {subjectsData.map((subject, index) => {
            const Icon = subjectIcons[index];
            return (
              <div
                key={index}
                onClick={() => openModal(subject)}
                className="border border-border rounded-lg p-5 flex flex-col gap-3 transition-all duration-300 hover:shadow-[0_0_15px_rgba(59,130,246,0.5)] hover:border-blue-400 hover:-translate-y-1 cursor-pointer"
              >
                <Icon className="w-8 h-8 text-accent transition-colors duration-300 group-hover:text-blue-500" strokeWidth={1.4} />
                <div>
                  <p className="font-semibold text-foreground text-sm">{subject.name}</p>
                  <p className="text-muted-foreground text-xs mt-0.5">{subject.range}</p>
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed">{subject.details}</p>
              </div>
            );
          })}
        </div>
      </section>

      <SubjectModal
        isOpen={modalOpen}
        onClose={closeModal}
        subject={selectedSubject}
      />
    </>
  );
};

export default Subjects;