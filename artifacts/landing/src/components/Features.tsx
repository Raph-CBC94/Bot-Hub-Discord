import React from 'react';
import { Shield, Zap, Terminal, Lock, Gamepad2, Gift } from 'lucide-react';
import { motion } from 'framer-motion';

const features = [
  {
    icon: <Shield className="w-6 h-6 text-blue-400" />,
    title: 'Ironclad Moderation',
    description: 'Ban, kick, mute, warn, and clear messages with precision. Set up auto-mod to handle spam before anyone sees it.'
  },
  {
    icon: <Lock className="w-6 h-6 text-indigo-400" />,
    title: 'Anti-Raid Protection',
    description: 'Lockdown channels instantly. Detect abnormal join patterns and automatically engage defensive measures.'
  },
  {
    icon: <Gift className="w-6 h-6 text-purple-400" />,
    title: 'Advanced Giveaways',
    description: 'Create, schedule, and automate giveaways. Built-in reroll system ensures fairness and keeps your community engaged.'
  },
  {
    icon: <Gamepad2 className="w-6 h-6 text-emerald-400" />,
    title: 'Interactive Mini-games',
    description: 'Keep your server active with Rock Paper Scissors, Guess the Number, and customizable Trivia sessions.'
  },
  {
    icon: <Terminal className="w-6 h-6 text-cyan-400" />,
    title: '20+ Slash Commands',
    description: 'A comprehensive suite of modern slash commands. Fast, responsive, and completely typed for zero guesswork.'
  },
  {
    icon: <Zap className="w-6 h-6 text-amber-400" />,
    title: 'Rich Announcements',
    description: 'Build stunning embedded messages and polls. Announce updates like a pro with our interactive builder.'
  }
];

export const Features = () => {
  return (
    <section className="py-32 relative bg-background border-t border-border/50">
      <div className="container px-4 mx-auto">
        <div className="mb-20 text-center max-w-3xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Engineered for Scale.</h2>
          <p className="text-xl text-muted-foreground">
            Everything you need to run a server of 10 or 100,000 members. No premium paywalls for basic functionality.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="p-8 rounded-2xl bg-card border border-card-border hover:border-primary/50 transition-colors group"
            >
              <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
