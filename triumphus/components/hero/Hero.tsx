'use client';

import { KineticHeadline } from './KineticHeadline';
import { MagneticButton } from '../shared/MagneticButton';
import { motion } from 'framer-motion';
import { Sparkles, Zap, TrendingUp, Shield } from 'lucide-react';
import { motion as m, stagger } from '@/lib/animations';

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden pt-32 pb-20 px-6">

      <div className="container mx-auto max-w-5xl">
        <motion.div
          initial={m.fadeUp.initial}
          animate={m.fadeUp.animate}
          transition={{ ...m.fadeUp.transition, delay: 0.1 }}
          className="text-center"
        >
          {/* Badge */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 160, damping: 20 }}
            className="inline-flex items-center gap-2 rounded-full glass px-4 py-2 mb-8"
          >
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">Build Your Business in Hours, Not Weeks</span>
          </motion.div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-balance mb-6">
            <span className="block mb-2">From</span>
            <KineticHeadline
              words={['Idea', 'Concept', 'Strategy', 'Vision']}
              className="inline-block text-5xl sm:text-6xl lg:text-7xl font-bold"
            />
            <span className="block mt-2">to Finished Product</span>
          </h1>

          {/* Subtitle */}
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
          >
            Your AI team of Manager, Developer & Marketer builds in real-time.
            <span className="text-foreground font-medium"> Strategy, Code, Marketing</span> –
            all in one flow.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <MagneticButton
              href="/auth/signin"
              className="text-lg px-8 py-6 h-auto"
              strength={25}
            >
              <Zap className="w-5 h-5 mr-2" />
              Start Now
            </MagneticButton>

            <MagneticButton
              href="#demo"
              variant="outline"
              className="text-lg px-8 py-6 h-auto"
            >
              Watch Live Demo
            </MagneticButton>
          </motion.div>

          {/* Trust indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="mt-16 flex flex-wrap items-center justify-center gap-8 text-sm text-muted-foreground"
          >
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              <span>AI-Powered Build System</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              <span>Continuous Business Growth</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary" />
              <span>Full Code & Asset Ownership</span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
