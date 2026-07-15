import React from 'react';

const BOT_INVITE_URL = 'https://discord.com/oauth2/authorize?client_id=1526703273283944679&permissions=8&scope=bot+applications.commands';

export const Footer = () => {
  return (
    <footer className="relative bg-background pt-32 pb-10 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-primary/5 pointer-events-none" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-24">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Ready to upgrade your server?</h2>
          <p className="text-xl text-muted-foreground mb-10">
            Join thousands of administrators who trust us to keep their communities safe, active, and thriving.
          </p>
          <a 
            href={BOT_INVITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-10 py-5 bg-white text-black hover:bg-gray-200 font-bold rounded-lg transition-all transform hover:scale-105 shadow-[0_0_30px_rgba(255,255,255,0.2)] text-lg"
          >
            Authorize Bot Now
          </a>
        </div>

        <div className="border-t border-border pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="font-mono">
            © {new Date().getFullYear()} Bot.config. All rights reserved.
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-foreground transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-foreground transition-colors">Support Server</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
