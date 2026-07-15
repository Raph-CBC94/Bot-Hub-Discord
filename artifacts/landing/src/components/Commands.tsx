import React from 'react';
import { motion } from 'framer-motion';
import { Terminal } from 'lucide-react';

const commands = [
  { cmd: '/ban', desc: 'Ban a member with optional message clearing.' },
  { cmd: '/kick', desc: 'Kick a member from the server.' },
  { cmd: '/mute', desc: 'Timeout a user for a specified duration.' },
  { cmd: '/warn', desc: 'Issue a formal warning to a member.' },
  { cmd: '/clear', desc: 'Bulk delete messages based on filters.' },
  { cmd: '/slowmode', desc: 'Set channel slowmode instantly.' },
  { cmd: '/lock', desc: 'Lockdown the current channel.' },
  { cmd: '/giveaway start', desc: 'Initiate a new giveaway.' },
  { cmd: '/giveaway reroll', desc: 'Pick a new winner for a giveaway.' },
  { cmd: '/rps', desc: 'Play Rock Paper Scissors.' },
  { cmd: '/guess', desc: 'Start a guess the number game.' },
  { cmd: '/trivia', desc: 'Start a server trivia session.' },
  { cmd: '/poll', desc: 'Create an interactive reaction poll.' },
  { cmd: '/announce', desc: 'Send a formatted embed announcement.' },
  { cmd: '/userinfo', desc: 'Display detailed info about a user.' },
  { cmd: '/serverinfo', desc: 'View server statistics and configuration.' }
];

export const Commands = () => {
  return (
    <section className="py-32 relative bg-card border-y border-border">
      <div className="container px-4 mx-auto max-w-5xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Precision in Every Keystroke</h2>
          <p className="text-muted-foreground">Type `/` and unlock power.</p>
        </div>

        <div className="bg-background rounded-xl border border-border p-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <Terminal className="w-32 h-32" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4 relative z-10">
            {commands.map((c, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="group flex flex-col gap-1 py-2 border-b border-border/50 last:border-0 md:border-b-0 md:border-l md:border-border/50 md:pl-4"
              >
                <div className="font-mono text-primary font-bold group-hover:text-blue-400 transition-colors">
                  {c.cmd}
                </div>
                <div className="text-sm text-muted-foreground">
                  {c.desc}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
