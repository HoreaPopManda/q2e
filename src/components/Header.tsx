
"use client";

import Link from "next/link";
import { Cross, LogOut, LayoutDashboard } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function Header() {
  const [isAdmin, setIsAdmin] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = typeof window !== "undefined" ? sessionStorage.getItem("admin_token") : null;
    setIsAdmin(!!token);
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem("admin_token");
    setIsAdmin(false);
    router.push("/");
    router.refresh();
  };

  return (
    <header className="w-full bg-background border-b border-border py-4">
      <div className="container mx-auto px-4 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="bg-primary p-1.5 rounded-lg group-hover:scale-105 transition-transform">
            <Cross className="h-6 w-6 text-primary-foreground fill-current" />
          </div>
          <span className="text-xl font-bold tracking-tight text-primary font-headline">
            quick<span className="text-foreground">2</span>emergency
          </span>
        </Link>
        <nav className="flex gap-4 md:gap-8 items-center">
          <Link href="/hospitals" className="text-sm font-bold hover:text-primary transition-colors tracking-wide hidden sm:block">
            Hospital Directory
          </Link>
          
          {isAdmin ? (
            <div className="flex items-center gap-2 md:gap-4">
              <Link href="/admin/dashboard" className="hidden md:flex items-center gap-2 text-xs font-bold text-primary hover:underline uppercase tracking-widest">
                <LayoutDashboard className="h-3.5 w-3.5" /> Dashboard
              </Link>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleLogout}
                className="text-xs font-bold text-destructive hover:text-destructive hover:bg-destructive/10 uppercase tracking-widest gap-2"
              >
                <LogOut className="h-3.5 w-3.5" /> Logout
              </Button>
            </div>
          ) : (
            <Link href="/admin" className="text-xs font-bold text-muted-foreground hover:text-primary transition-colors uppercase tracking-widest border-l pl-4 md:pl-8 border-border">
              Admin Access
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
