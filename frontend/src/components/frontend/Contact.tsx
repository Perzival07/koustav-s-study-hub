import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useInView } from "@/hooks/useInView";

const Contact = () => {
  const { t } = useLanguage();
  const { ref, isInView } = useInView<HTMLDivElement>({ threshold: 0.2 });
  const [form, setForm] = useState({ name: "", classLevel: "", subject: "", phone: "" });
  
  const whatsappNumber = "919123924645"; // India (91) + 9123924645

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!form.name || !form.classLevel || !form.subject || !form.phone) {
      alert("Please fill in all fields");
      return;
    }
    
    if (form.phone.length < 10) {
      alert("Please enter a valid phone number");
      return;
    }
    
    const message = `Hi, I'm ${form.name} (Class ${form.classLevel}). I'm interested in ${form.subject} tutoring. Phone: ${form.phone}`;
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`, "_blank");
  };

  return (
    <section id="contact" className="py-16 sm:py-24 container max-w-5xl px-4 sm:px-6">
      <div className="border-t border-border pt-16">
        <p className="text-sm sm:text-base font-semibold tracking-widest uppercase text-muted-foreground mb-8">{t.contact.title}</p>
        <div
          ref={ref}
          className={`transition-all duration-700 transform ${
            isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          }`}
        >
        <form onSubmit={handleSubmit} className="space-y-5 max-w-sm">
          <input
            name="name"
            placeholder={t.contact.namePlaceholder}
            value={form.name}
            onChange={handleChange}
            required
            className="w-full bg-transparent border-b border-border text-foreground text-sm py-2 placeholder:text-muted-foreground focus:outline-none focus:border-accent transition-colors"
          />
          
          <input
            name="classLevel"
            placeholder={t.contact.classPlaceholder}
            value={form.classLevel}
            onChange={handleChange}
            required
            className="w-full bg-transparent border-b border-border text-foreground text-sm py-2 placeholder:text-muted-foreground focus:outline-none focus:border-accent transition-colors"
          />
          
          <select
            name="subject"
            value={form.subject}
            onChange={handleChange}
            required
            className="w-full bg-transparent border-b border-border text-foreground text-sm py-2 focus:outline-none focus:border-accent transition-colors"
          >
            <option value="" disabled>{t.contact.subjectPlaceholder}</option>
            {t.subjects.items.map((subject, index) => (
              <option key={index} value={subject.name} className="bg-background">
                {subject.name}
              </option>
            ))}
          </select>
          
          <input
            name="phone"
            placeholder={t.contact.phonePlaceholder}
            value={form.phone}
            onChange={handleChange}
            required
            type="tel"
            className="w-full bg-transparent border-b border-border text-foreground text-sm py-2 placeholder:text-muted-foreground focus:outline-none focus:border-accent transition-colors"
          />
          
          <button
            type="submit"
            className="mt-4 border border-foreground text-foreground text-sm tracking-wide px-6 py-3 hover:bg-foreground hover:text-background transition-colors duration-200"
          >
            {t.contact.sendButton}
          </button>
        </form>
        <p className="mt-6 text-muted-foreground text-sm">
          {t.contact.orMessage}{" "}
          <a 
            href={`https://wa.me/${whatsappNumber}`} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="underline underline-offset-4 hover:text-foreground transition-colors"
          >
            {t.contact.whatsappLink}
          </a>
        </p>
        </div>
      </div>
    </section>
  );
};

export default Contact;