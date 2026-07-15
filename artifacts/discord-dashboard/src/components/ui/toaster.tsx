import * as React from "react";
import * as ToastPrimitives from "@radix-ui/react-toast";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

export function Toaster() {
  return (
    <ToastPrimitives.Provider>
      <ToastPrimitives.Viewport className="fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]" />
    </ToastPrimitives.Provider>
  );
}

// A simple global toast system since we don't have the full shadcn implementation generated
let toastCount = 0;
type ToastProps = { title?: string; description?: string; variant?: "default" | "destructive" };

export const useToast = () => {
  const [toasts, setToasts] = React.useState<(ToastProps & { id: string })[]>([]);

  const toast = React.useCallback(({ title, description, variant }: ToastProps) => {
    const id = (++toastCount).toString();
    // Normally this would dispatch to a global store, we'll just log or use a simple hack for now if full context isn't available
    console.log(`[Toast] ${title}: ${description}`);
    // Real implementation would render the toast in the Toaster component
  }, []);

  return { toast };
};
