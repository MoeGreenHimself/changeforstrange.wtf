import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Compass, Flame, History, Home, Library, Menu, PlaySquare, Settings, User } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { ContentFilterToggle } from "./ContentFilterToggle";

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [, setLocation] = useLocation();

  const toggleSidebar = () => setIsOpen(!isOpen);

  const NavItem = ({ icon: Icon, label, active = false, onClick }: { icon: any, label: string, active?: boolean, onClick?: () => void }) => (
    <Button
      variant="ghost"
      onClick={onClick}
      className={cn(
        "w-full justify-start gap-4 px-4 py-6 text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all duration-300 group",
        active && "text-primary bg-primary/10 border-r-2 border-primary"
      )}
    >
      <Icon className={cn("h-5 w-5 transition-transform group-hover:scale-110", active && "text-primary")} />
      <span className={cn("font-serif tracking-wider transition-opacity duration-300", !isOpen && "opacity-0 hidden md:hidden")}>
        {label}
      </span>
    </Button>
  );

  return (
    <div 
      className={cn(
        "relative flex flex-col border-r border-primary/10 bg-black/95 backdrop-blur-xl transition-all duration-500 ease-in-out z-40",
        isOpen ? "w-64" : "w-20",
        className
      )}
    >
      {/* Toggle / Header */}
      <div className="flex h-20 items-center px-6 border-b border-primary/10">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={toggleSidebar}
          className="text-primary hover:bg-primary/10 hover:text-primary"
        >
          <Menu className="h-6 w-6" />
        </Button>
        {isOpen && (
          <span className="ml-4 font-serif font-bold text-lg text-primary tracking-widest animate-in fade-in duration-500">
            STRANGE
          </span>
        )}
      </div>

      <ScrollArea className="flex-1 py-6">
        <div className="space-y-2 px-2">
          <NavItem icon={Home} label="Sanctum" active onClick={() => setLocation("/home")} />
          <NavItem icon={Compass} label="Discover" onClick={() => setLocation("/discover")} />
          <NavItem icon={Flame} label="Trending" onClick={() => setLocation("/trending")} />
          <div className="my-4 h-px bg-primary/10 mx-4" />
          <NavItem icon={Library} label="Library" onClick={() => setLocation("/library")} />
          <NavItem icon={History} label="History" onClick={() => setLocation("/history")} />
          <NavItem icon={PlaySquare} label="Your Videos" onClick={() => setLocation("/my-videos")} />
          <div className="my-4 h-px bg-primary/10 mx-4" />
          <NavItem icon={Settings} label="Settings" onClick={() => setLocation("/settings")} />
        </div>
      </ScrollArea>

      {/* User Profile Snippet */}
      <div className="p-4 border-t border-primary/10 space-y-3">
        {isOpen && <ContentFilterToggle />}
        <Button 
          variant="ghost" 
          className="w-full justify-start gap-3 px-2 hover:bg-primary/5"
          onClick={() => setLocation("/profile")}
        >
          <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/50">
            <User className="h-4 w-4 text-primary" />
          </div>
          {isOpen && (
            <div className="flex flex-col items-start text-left animate-in fade-in">
              <span className="text-sm font-bold text-foreground">Guest</span>
              <span className="text-xs text-muted-foreground">View Profile</span>
            </div>
          )}
        </Button>
      </div>
    </div>
  );
}
