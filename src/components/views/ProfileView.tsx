"use client";

import React from 'react';
import { ScrollArea } from "@/components/ui/scroll-area";
import { Shield, Bell, Lock, LogOut, ChevronRight, Server } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useMQTT } from '@/components/mqtt/MQTTProvider';
import { useAuth } from '@/context/auth-context';

export function ProfileView() {
  const { disconnect, status } = useMQTT();
  const { user, logout } = useAuth();

  const displayName = user?.display_name ?? '?';
  const isAdmin = user?.is_admin ?? false;

  const menuItems = [
    { label: 'Sicurezza Account', icon: Shield, color: 'text-blue-500' },
    { label: 'Notifiche Push', icon: Bell, color: 'text-yellow-500' },
    { label: 'Privacy & Dati', icon: Lock, color: 'text-green-500' },
    { label: 'Configurazione Server', icon: Server, color: 'text-primary' },
  ];

  const handleLogout = () => {
    disconnect();
    logout();
  };

  return (
    <ScrollArea className="h-full">
      <div className="px-6 space-y-8 pb-4">
        <div className="flex flex-col items-center text-center space-y-4 py-4">
          <div className="relative">
            <Avatar className="h-24 w-24 border-4 border-background shadow-xl">
              <AvatarFallback className="bg-primary text-primary-foreground text-3xl font-black">
                {displayName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="absolute bottom-0 right-0 h-6 w-6 bg-accent border-4 border-background rounded-full" />
          </div>
          <div>
            <h2 className="text-xl font-bold">{displayName}</h2>
            <p className="text-sm text-muted-foreground">
              {isAdmin ? 'Amministratore' : 'Operatore Autorizzato'}
            </p>
          </div>
        </div>

        <div className="bg-card/50 rounded-2xl border border-border overflow-hidden">
          {menuItems.map((item, index) => (
            <div
              key={item.label}
              className={`flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors ${index !== menuItems.length - 1 ? 'border-b border-border' : ''}`}
            >
              <div className="flex items-center gap-3">
                <item.icon className={`h-5 w-5 ${item.color}`} />
                <span className="text-sm font-medium">{item.label}</span>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <div className="p-4 bg-muted/30 rounded-2xl border border-border">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Stato Broker</span>
              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${status === 'connected' ? 'bg-accent/20 text-accent' : 'bg-destructive/20 text-destructive'}`}>
                {status}
              </span>
            </div>
            <p className="text-[10px] text-muted-foreground italic">
              Connessione tramite protocollo MQTT v3.1.1 WebSocket
            </p>
          </div>

          <Button
            variant="destructive"
            className="w-full h-12 rounded-xl font-bold gap-2 shadow-lg shadow-destructive/10"
            onClick={handleLogout}
          >
            <LogOut className="h-5 w-5" />
            Termina Sessione
          </Button>
        </div>
      </div>
    </ScrollArea>
  );
}
