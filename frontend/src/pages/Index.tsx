import Header from "@/components/frontend/Header";
import Hero from "@/components/frontend/Hero";
import About from "@/components/frontend/About";
import Differentiators from "@/components/frontend/Differentiators";
import Subjects from "@/components/frontend/Subjects";
import YouTubeSection from "@/components/frontend/YouTubeSection";
import Contact from "@/components/frontend/Contact";
import Footer from "@/components/frontend/Footer";
import ParticlesBackground from "@/components/frontend/ParticlesBackground";

const Index = () => {
  return (
    <div className="min-h-screen bg-background relative">
      <ParticlesBackground />
      <div className="relative z-10">
        <Header />
        <Hero />
        <About />
        <Differentiators />
        <Subjects />
        <YouTubeSection />
        <Contact />
        <Footer />
      </div>
    </div>
  );
};

export default Index;
