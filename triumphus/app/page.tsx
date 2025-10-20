'use client';

import { Hero } from '@/components/hero/Hero';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { Brain, Code, Megaphone, Shield, Zap, TrendingUp, FileText, Database, Target, Calendar, Mail, Share2 } from 'lucide-react';
import { MagneticButton } from '@/components/shared/MagneticButton';
import { motion as m } from '@/lib/animations';
import { ShaderAnimation } from '@/components/ui/shader-lines';

const features = [
  {
    icon: Brain,
    title: 'Strategy Manager',
    description: 'Your personal business architect. Continuously analyzes market trends, optimizes your strategy, and guides growth decisions. Always learning, always improving.',
    badge: 'ALWAYS ON',
  },
  {
    icon: Code,
    title: 'Developer Agent',
    description: 'Builds and maintains your product infrastructure on the platform. Handles deployments, database management, and technical operations. Zero DevOps required.',
    badge: 'FULLY MANAGED',
  },
  {
    icon: Megaphone,
    title: 'Marketing Specialist',
    description: 'Manages your entire marketing engine: Email campaigns, social media, content creation, and customer communications. All automated, all integrated.',
    badge: 'AUTO-PILOT',
  },
];

const platformFeatures = [
  {
    icon: Brain,
    title: 'AI-Powered Business Infrastructure',
    items: ['Strategic Planning Dashboard', 'Market Intelligence System', 'Revenue Optimization Engine', 'Real-Time Analytics', 'Growth Forecasting'],
    color: 'holo2',
  },
  {
    icon: Code,
    title: 'Complete Development Platform',
    items: ['Hosted Application Environment', 'Automated Deployment Pipeline', 'Database Management', 'API Infrastructure', 'Version Control System'],
    color: 'holo3',
  },
  {
    icon: Megaphone,
    title: 'Integrated Marketing Suite',
    items: ['Email Campaign Manager', 'Social Media Automation', 'Content Management System', 'Customer Communication Hub', 'Analytics & Tracking'],
    color: 'holo4',
  },
];

export default function Landing() {
  return (
    <main className="relative min-h-screen">
      {/* Shader Background */}
      <div className="fixed inset-0 z-0 opacity-25 dark:opacity-50 pointer-events-none">
        <ShaderAnimation />
      </div>

      <div className="relative z-10">
        <Hero />
      </div>

      {/* Features Section */}
      <section className="relative z-10 py-24 px-6">
        <div className="container mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <Badge className="mb-4">YOUR AI TEAM</Badge>
            <h2 className="text-4xl lg:text-5xl font-bold mb-4">
              3 Agents. Working For{' '}
              <span className="text-primary">YOUR Business</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Your dedicated AI team, always available on the platform. Building, optimizing, and scaling – 24/7.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                >
                  <Card className="p-8 glass hover:glow transition-all duration-300 h-full">
                    <div className="mb-4 inline-flex p-3 rounded-xl bg-primary/10">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <Badge variant="secondary" className="mb-3">
                      {feature.badge}
                    </Badge>
                    <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="relative z-10 py-24 px-6 bg-secondary/20">
        <div className="container mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl lg:text-5xl font-bold mb-4">
              From Conversation to{' '}
              <span className="text-primary">Finished Business</span>
            </h2>
            <p className="text-lg text-muted-foreground">
              Your Investment in Action – How Your Idea Becomes Reality
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Chat with Your AI Strategist',
                desc: 'Share your vision. The AI asks targeted questions, understands your goals, and creates the perfect master plan for YOUR business.',
              },
              {
                step: '02',
                title: 'Your AI Team Builds in Real-Time',
                desc: 'Strategy Manager, Developer & Marketer work in parallel. Track progress live and watch your business come to life on the platform.',
              },
              {
                step: '03',
                title: 'Launch & Scale on Our Platform',
                desc: 'Everything runs on Triumphus. Your AI team handles code, marketing, payments, hosting – your complete business infrastructure. No setup. No complexity.',
              },
            ].map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.15 }}
                className="relative"
              >
                <div className="text-6xl font-mono font-bold text-primary/20 mb-4 drop-shadow-sm">
                  {item.step}
                </div>
                <h3 className="text-2xl font-semibold mb-3 drop-shadow-sm">{item.title}</h3>
                <p className="text-muted-foreground drop-shadow-sm">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* What You'll Build */}
      <section className="relative z-10 py-24 px-6">
        <div className="container mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="mb-4">ALL-IN-ONE PLATFORM</Badge>
            <h2 className="text-4xl lg:text-5xl font-bold mb-4">
              Your Business{' '}
              <span className="text-primary">Lives Here</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to build, launch, and scale. One platform. Your AI team working 24/7 as your business backbone.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {platformFeatures.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.1 }}
                >
                  <Card className="p-6 glass h-full border-primary/20 hover:border-primary/40 transition-all">
                    <div className="mb-4 inline-flex p-3 rounded-xl bg-primary/10">
                      <Icon className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold mb-4">{feature.title}</h3>
                    <ul className="space-y-2">
                      {feature.items.map((item, itemIdx) => (
                        <li key={itemIdx} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <Zap className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 py-24 px-6">
        <div className="container mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass p-12 rounded-3xl text-center glow-lg border border-primary/20"
          >
            <Badge className="mb-6">EARLY ACCESS PRICING</Badge>
            <h2 className="text-4xl lg:text-5xl font-bold mb-4">
              Invest in{' '}
              <span className="text-primary">Your Future</span>
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              For less than a freelancer hour, get your entire business infrastructure powered by AI.
              Strategy, development, marketing, hosting – all managed on one platform. Your business runs here.
            </p>
            <MagneticButton href="/auth/signin" className="text-lg px-10 py-7 h-auto mb-6">
              <Zap className="w-5 h-5 mr-2" />
              Launch Your Business Now
            </MagneticButton>
            <div className="grid grid-cols-3 gap-6 max-w-2xl mx-auto mt-8 pt-8 border-t border-primary/10">
              <div>
                <div className="text-2xl font-bold text-primary mb-1">$49</div>
                <div className="text-xs text-muted-foreground">Per Month</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-primary mb-1">24/7</div>
                <div className="text-xs text-muted-foreground">AI Team Access</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-primary mb-1">∞</div>
                <div className="text-xs text-muted-foreground">Platform Features</div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t py-12 px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-sm text-muted-foreground flex items-center gap-2">
              <span>© 2024 Triumphus • Made with</span>
              <Zap className="w-3 h-3 text-primary" />
              <span>by AI</span>
            </div>
            <div className="flex gap-6 text-sm text-muted-foreground">
              <a href="#" className="hover:text-foreground transition-colors">
                Legal
              </a>
              <a href="#" className="hover:text-foreground transition-colors">
                Privacy
              </a>
              <a href="mailto:hello@triumphus.com" className="hover:text-foreground transition-colors">
                Contact
              </a>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
