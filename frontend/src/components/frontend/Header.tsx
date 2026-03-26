import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";
import { Languages, Menu, X, Sun, Moon, LogOut, User } from "lucide-react";

const Header = () => {
  const { language, toggleLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  console.log('User role:', user?.role);

  const navLinks = [
    { label: t.nav.about, href: "/#about" },
    { label: t.nav.subjects, href: "/#subjects" },
    { label: t.nav.contact, href: "/#contact" },
  ];

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 bg-background/90 backdrop-blur-sm border-b border-border">
      <div className="container max-w-5xl flex items-center justify-between h-16 px-4 sm:px-6">
        {/* Logo */}
        <a href="/" className="flex items-center gap-3">
          <img src={theme === 'dark' ? "/logo_dark.svg" : "/logo_bright.svg"} alt="Classes by Koustav" className="w-10 h-10 object-contain" />
          <span className="text-base font-medium text-foreground tracking-tight hidden sm:inline-block">
            Classes by Koustav
          </span>
        </a>

        {/* Desktop navigation (hidden on mobile) */}
        <nav className="hidden sm:flex items-center gap-6">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm tracking-wide text-muted-foreground hover:text-foreground transition-colors"
            >
              {link.label}
            </a>
          ))}
          
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          {/* Language toggle */}
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Toggle language"
          >
            <Languages className="w-4 h-4" />
            <span>{language === 'en' ? 'BN' : 'EN'}</span>
          </button>
          
          <a href="/login" className="text-sm font-medium bg-primary text-primary-foreground px-4 py-1.5 rounded-full hover:bg-primary/90 transition-colors ml-2">
            Login
          </a>
        </nav>

        {/* Mobile menu button (visible only on mobile) */}
        <div className="flex items-center gap-4 sm:hidden">
          <a href="/login" className="text-sm font-medium bg-primary text-primary-foreground px-4 py-1.5 rounded-full hover:bg-primary/90 transition-colors">
            Login
          </a>
          <button
            className="p-2 text-muted-foreground hover:text-foreground"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {mobileMenuOpen && (
        <div className="sm:hidden absolute top-16 left-0 right-0 bg-background/95 backdrop-blur-sm border-b border-border shadow-lg">
          <nav className="flex flex-col items-center py-4 space-y-4">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-base text-foreground hover:text-accent transition-colors"
                onClick={closeMenu}
              >
                {link.label}
              </a>
            ))}

            {/* Theme toggle in mobile menu */}
            <button
              onClick={() => {
                toggleTheme();
                closeMenu();
              }}
              className="flex items-center gap-2 text-base text-foreground hover:text-accent transition-colors mt-4"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-5 h-5" />
                  <span>Dark Mode</span>
                </>
              ) : (
                <>
                  <Sun className="w-5 h-5" />
                  <span>Light Mode</span>
                </>
              )}
            </button>

            {/* Language toggle in mobile menu */}
            <button
              onClick={() => {
                toggleLanguage();
                closeMenu(); // close the menu after changing language
              }}
              className="flex items-center gap-2 text-base text-foreground hover:text-accent transition-colors"
            >
              <Languages className="w-5 h-5" />
              <span>{language === 'en' ? 'বাংলা' : 'English'}</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;