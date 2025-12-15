import { Link, useLocation } from "wouter";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Home, User, HeartHandshake, LogOut, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function Sidebar() {
  const [location] = useLocation();
  const { currentUser, logout } = useApp();

  const links = [
    { href: "/feed", label: "Feed", icon: Home },
    { href: `/profile/${currentUser?.id}`, label: "Profile", icon: User },
    { href: "/family", label: "Family", icon: Users },
    { href: "/requests", label: "Requests", icon: HeartHandshake },
  ];

  const DesktopNav = () => (
    <div className="flex flex-col h-full bg-sidebar text-sidebar-foreground p-6 border-r border-sidebar-border">
      <div className="mb-8">
        <h1 className="text-2xl font-bold font-heading text-primary flex items-center gap-2">
          <span className="text-3xl">👨‍👩‍👧‍👦</span> FamilyCircle
        </h1>
      </div>

      <nav className="space-y-2 flex-1">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location === link.href;
          return (
            <Link key={link.href} href={link.href}>
              <a 
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group font-medium",
                  isActive 
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm" 
                    : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-muted-foreground"
                )}
              >
                <Icon className={cn("w-5 h-5", isActive ? "stroke-[2.5px]" : "stroke-2")} />
                {link.label}
              </a>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-sidebar-border pt-6">
        <div className="flex items-center gap-3 mb-4 px-2">
          <Avatar className="h-10 w-10 border-2 border-background shadow-sm">
            <AvatarImage src={currentUser?.avatar} />
            <AvatarFallback>{currentUser?.name[0]}</AvatarFallback>
          </Avatar>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-bold truncate">{currentUser?.name}</p>
            <p className="text-xs text-muted-foreground truncate">Online</p>
          </div>
        </div>
        <Button 
          variant="outline" 
          className="w-full justify-start gap-2 border-dashed" 
          onClick={logout}
          data-testid="button-logout"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 fixed inset-y-0 z-50">
        <DesktopNav />
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-sidebar border-t border-sidebar-border">
        <div className="flex justify-around items-center h-16 px-2">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = location === link.href;
            return (
              <Link key={link.href} href={link.href}>
                <a 
                  className={cn(
                    "flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg transition-all duration-200 min-w-[60px]",
                    isActive 
                      ? "text-primary" 
                      : "text-muted-foreground"
                  )}
                  data-testid={`nav-${link.label.toLowerCase()}`}
                >
                  <Icon className={cn("w-5 h-5", isActive ? "stroke-[2.5px]" : "stroke-2")} />
                  <span className="text-xs font-medium">{link.label}</span>
                </a>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
