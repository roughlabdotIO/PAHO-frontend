
"use client";

import React from 'react';
import { MessageSquare, Users, User, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

export type TabType = 'chats' | 'contacts' | 'profile';

interface MobileNavBarProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export function MobileNavBar({ activeTab, onTabChange }: MobileNavBarProps) {
  const tabs = [
    { id: 'chats' as TabType, label: 'Chat', icon: MessageSquare },
    { id: 'contacts' as TabType, label: 'Contatti', icon: Users },
    { id: 'profile' as TabType, label: 'Profilo', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-16 bg-card/80 backdrop-blur-xl border-t border-border flex items-center justify-around px-2 z-50 safe-area-pb">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={cn(
              "flex flex-col items-center justify-center flex-1 h-full gap-1 transition-all duration-200",
              isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <div className={cn(
              "p-1 rounded-xl transition-all",
              isActive && "bg-primary/10"
            )}>
              <Icon className={cn("h-6 w-6", isActive ? "fill-primary/20" : "")} />
            </div>
            <span className={cn("text-[10px] font-bold uppercase tracking-widest", isActive ? "opacity-100" : "opacity-60")}>
              {tab.label}
            </span>
            {isActive && (
              <div className="absolute top-0 w-8 h-1 bg-primary rounded-b-full" />
            )}
          </button>
        );
      })}
    </nav>
  );
}
