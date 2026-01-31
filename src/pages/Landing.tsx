import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Disclaimer } from '@/components/Disclaimer';
import { 
  Sparkles, 
  Wind, 
  Flame, 
  Droplets, 
  ArrowRight, 
  Calendar,
  Brain,
  Shield,
  Leaf,
  ChevronRight
} from 'lucide-react';

export default function Landing() {
  const [hoveredDosha, setHoveredDosha] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Hero Section */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-kapha/5" />
        
        <nav className="relative max-w-7xl mx-auto px-4 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-kapha flex items-center justify-center animate-pulse-glow">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-xl text-foreground">AYUSH-Twin RituSense</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/assess">
              <Button>
                Get Started
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </nav>

        <div className="relative max-w-7xl mx-auto px-4 py-16 md:py-24">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Leaf className="w-4 h-4" />
              AI-Powered Ayurvedic Health Intelligence
            </div>
            
            <h1 className="text-4xl md:text-6xl font-display font-bold text-foreground leading-tight">
              Your Personal
              <span className="text-gradient-primary"> Digital Twin</span>
              <br />for Seasonal Wellness
            </h1>
            
            <p className="mt-6 text-lg text-muted-foreground max-w-2xl">
              RituSense creates a living digital representation of your Ayurvedic constitution, 
              predicting seasonal health risks and providing personalized preventive guidance 
              based on ancient wisdom and modern intelligence.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/assess">
                <Button size="lg" className="h-12 px-6">
                  Start Your Assessment
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Button variant="outline" size="lg" className="h-12 px-6">
                Learn More
              </Button>
            </div>

            <div className="mt-8">
              <Disclaimer variant="inline" />
            </div>
          </div>

          {/* Floating Dosha Icons */}
          <div className="hidden lg:block absolute right-12 top-1/2 -translate-y-1/2">
            <div className="relative w-72 h-72">
              <div 
                className="absolute top-0 left-1/2 -translate-x-1/2 w-20 h-20 dosha-vata rounded-full flex items-center justify-center animate-float cursor-pointer transition-transform hover:scale-110"
                onMouseEnter={() => setHoveredDosha('vata')}
                onMouseLeave={() => setHoveredDosha(null)}
              >
                <Wind className="w-10 h-10 text-white" />
              </div>
              <div 
                className="absolute bottom-4 left-0 w-20 h-20 dosha-pitta rounded-full flex items-center justify-center animate-float cursor-pointer transition-transform hover:scale-110"
                style={{ animationDelay: '1s' }}
                onMouseEnter={() => setHoveredDosha('pitta')}
                onMouseLeave={() => setHoveredDosha(null)}
              >
                <Flame className="w-10 h-10 text-white" />
              </div>
              <div 
                className="absolute bottom-4 right-0 w-20 h-20 dosha-kapha rounded-full flex items-center justify-center animate-float cursor-pointer transition-transform hover:scale-110"
                style={{ animationDelay: '2s' }}
                onMouseEnter={() => setHoveredDosha('kapha')}
                onMouseLeave={() => setHoveredDosha(null)}
              >
                <Droplets className="w-10 h-10 text-white" />
              </div>
              
              {/* Connecting lines */}
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 288 288">
                <line x1="144" y1="40" x2="40" y2="248" stroke="hsl(var(--border))" strokeWidth="1" strokeDasharray="4" />
                <line x1="144" y1="40" x2="248" y2="248" stroke="hsl(var(--border))" strokeWidth="1" strokeDasharray="4" />
                <line x1="40" y1="248" x2="248" y2="248" stroke="hsl(var(--border))" strokeWidth="1" strokeDasharray="4" />
              </svg>

              {hoveredDosha && (
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-card rounded-lg shadow-lg p-3 text-center animate-scale-in">
                  <p className="font-semibold text-foreground capitalize">{hoveredDosha}</p>
                  <p className="text-xs text-muted-foreground">
                    {hoveredDosha === 'vata' && 'Air & Space'}
                    {hoveredDosha === 'pitta' && 'Fire & Water'}
                    {hoveredDosha === 'kapha' && 'Earth & Water'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Features Section */}
      <section className="py-16 md:py-24 bg-card">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground">
              How RituSense Works
            </h2>
            <p className="mt-4 text-muted-foreground">
              A three-step journey to personalized seasonal wellness
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                icon: Brain,
                title: 'Prakriti Assessment',
                description: 'Complete a comprehensive questionnaire based on classical Ayurvedic texts to determine your unique constitutional type (Prakriti).'
              },
              {
                step: '02',
                icon: Calendar,
                title: 'Seasonal Mapping',
                description: 'Your Digital Twin automatically tracks Ayurvedic seasons (Ritu) and calculates your personalized dosha imbalance risk.'
              },
              {
                step: '03',
                icon: Shield,
                title: 'Preventive Guidance',
                description: 'Receive customized diet, lifestyle, and routine recommendations (Ritucharya) to maintain optimal balance throughout the year.'
              }
            ].map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.step} className="relative">
                  <div className="card-elevated p-6 h-full">
                    <span className="text-6xl font-display font-bold text-muted/30 absolute top-4 right-4">
                      {feature.step}
                    </span>
                    <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                      <Icon className="w-7 h-7 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold text-foreground mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Dosha Introduction */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground">
              The Three Doshas
            </h2>
            <p className="mt-4 text-muted-foreground">
              Understanding the fundamental energies that govern your body and mind
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                dosha: 'vata',
                icon: Wind,
                title: 'Vata',
                subtitle: 'Air & Space',
                description: 'Governs movement, creativity, and nervous system. When balanced: energetic and creative. When imbalanced: anxiety and restlessness.',
                qualities: ['Light', 'Cold', 'Dry', 'Mobile', 'Subtle']
              },
              {
                dosha: 'pitta',
                icon: Flame,
                title: 'Pitta',
                subtitle: 'Fire & Water',
                description: 'Governs metabolism, digestion, and transformation. When balanced: focused and decisive. When imbalanced: irritability and inflammation.',
                qualities: ['Hot', 'Sharp', 'Light', 'Oily', 'Intense']
              },
              {
                dosha: 'kapha',
                icon: Droplets,
                title: 'Kapha',
                subtitle: 'Earth & Water',
                description: 'Governs structure, stability, and immunity. When balanced: calm and nurturing. When imbalanced: lethargy and attachment.',
                qualities: ['Heavy', 'Slow', 'Cool', 'Stable', 'Smooth']
              }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div 
                  key={item.dosha}
                  className="card-elevated overflow-hidden group hover:shadow-xl transition-shadow"
                >
                  <div className={`h-2 dosha-${item.dosha}`} />
                  <div className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                      <div className={`w-14 h-14 dosha-${item.dosha} rounded-full flex items-center justify-center group-hover:animate-pulse-glow`}>
                        <Icon className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-foreground">{item.title}</h3>
                        <p className="text-sm text-muted-foreground">{item.subtitle}</p>
                      </div>
                    </div>
                    <p className="text-muted-foreground mb-4">{item.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {item.qualities.map(q => (
                        <span 
                          key={q}
                          className={`text-xs px-2 py-1 rounded-full bg-${item.dosha}-light text-${item.dosha}-foreground`}
                        >
                          {q}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24 bg-gradient-to-r from-primary to-kapha">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-display font-bold text-primary-foreground">
            Begin Your Wellness Journey
          </h2>
          <p className="mt-4 text-primary-foreground/90 max-w-xl mx-auto">
            Take the first step towards understanding your unique constitution and 
            receiving personalized seasonal health guidance.
          </p>
          <div className="mt-8">
            <Link to="/assess">
              <Button size="lg" variant="secondary" className="h-12 px-8">
                Start Free Assessment
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t bg-card">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-kapha flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-display font-semibold text-foreground">AYUSH-Twin RituSense</span>
            </div>
            <Disclaimer variant="footer" />
          </div>
        </div>
      </footer>
    </div>
  );
}
