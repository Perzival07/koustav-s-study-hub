import { X } from "lucide-react";
import { useEffect } from "react";

interface SubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  subject: {
    name: string;
    range: string;
    details: string;
    approaches: string[];
  } | null;
}

const SubjectModal = ({ isOpen, onClose, subject }: SubjectModalProps) => {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen || !subject) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative bg-background border border-border rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Close"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="pr-8">
          <h3 className="text-2xl font-semibold text-foreground mb-1">{subject.name}</h3>
          <p className="text-sm text-accent mb-2">{subject.range}</p>
          <p className="text-muted-foreground mb-6 pb-4 border-b border-border">{subject.details}</p>

          <h4 className="text-lg font-medium text-foreground mb-4">Teaching Approach</h4>
          <ul className="space-y-3">
            {subject.approaches.map((approach, idx) => (
              <li key={idx} className="flex gap-3">
                <span className="text-accent font-bold">•</span>
                <span className="text-foreground text-base">{approach}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 text-sm text-muted-foreground border-t border-border pt-4">
            <p>Click outside or press ESC to close</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubjectModal;
