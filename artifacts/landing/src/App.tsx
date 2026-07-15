import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { Hero } from '@/components/Hero';
import { Features } from '@/components/Features';
import { DashboardPreview } from '@/components/DashboardPreview';
import { Commands } from '@/components/Commands';
import { Footer } from '@/components/Footer';

const queryClient = new QueryClient();

function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground selection:bg-primary/30 font-sans">
      <Hero />
      <Features />
      <DashboardPreview />
      <Commands />
      <Footer />
    </main>
  );
}

function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4 font-mono text-primary">404</h1>
        <p className="text-muted-foreground">Sector not found.</p>
        <a href="/" className="mt-6 inline-block px-4 py-2 border border-border rounded hover:bg-secondary transition-colors">
          Return Home
        </a>
      </div>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <Router />
      </WouterRouter>
    </QueryClientProvider>
  );
}

export default App;
