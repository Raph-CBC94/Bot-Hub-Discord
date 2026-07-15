import React, { useState } from "react";
import { Link, useLocation } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center animate-in fade-in duration-700">
      <div className="text-primary font-mono text-9xl font-bold mb-4 opacity-80">404</div>
      <h1 className="text-3xl font-bold mb-4 tracking-tight">Signal Lost</h1>
      <p className="text-muted-foreground max-w-md mb-8">
        The sector you're looking for doesn't exist or you lack clearance to view it.
      </p>
      <Link href="/" className="px-6 py-3 bg-primary text-primary-foreground font-medium rounded-md hover:bg-primary/90 transition-colors">
        Return to Command Center
      </Link>
    </div>
  );
}
