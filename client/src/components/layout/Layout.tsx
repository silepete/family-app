import { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { useApp } from "@/lib/store";
import { useLocation } from "wouter";

export function Layout({ children }: { children: ReactNode }) {
  const { currentUser } = useApp();
  const [location] = useLocation();

  if (!currentUser && location === "/") {
    return <main className="min-h-screen bg-background">{children}</main>;
  }

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <main className="flex-1 md:ml-64 p-4 md:p-8 pb-20 md:pb-8 transition-all duration-300 ease-in-out">
        <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
          {children}
        </div>
      </main>
    </div>
  );
}
