"use client";

import React, { useState } from 'react';
import { AuthProvider, useAuth } from '@/context/auth-context';
import { MQTTProvider } from "@/components/mqtt/MQTTProvider";
import { MessageList } from "@/components/mqtt/MessageList";
import { MessageComposer } from "@/components/mqtt/MessageComposer";
import { AccessScreen } from "@/components/AccessScreen";
import { ChatListView } from "@/components/views/ChatListView";
import { ContactsView } from "@/components/views/ContactsView";
import { ProfileView } from "@/components/views/ProfileView";
import { MobileNavBar, TabType } from "@/components/navigation/MobileNavBar";
import { useMQTT } from "@/components/mqtt/MQTTProvider";
import { ChevronLeft, Info, Search, MoreVertical, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

function AppContent() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('chats');
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const { status, setActiveTopic } = useMQTT();

  const handleSelectChat = (topic: string) => {
    setActiveTopic(topic);
    setSelectedChat(topic);
  };

  const handleBack = () => {
    setSelectedChat(null);
  };

  if (selectedChat) {
    return (
      <div className="flex flex-col h-full bg-background animate-in slide-in-from-right duration-300">
        <header className="h-14 px-4 border-b border-border bg-card/80 backdrop-blur-md flex items-center justify-between shrink-0 sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={handleBack} className="h-9 w-9 -ml-2">
              <ChevronLeft className="h-6 w-6" />
            </Button>
            <div className="flex flex-col">
              <span className="text-sm font-bold truncate max-w-[150px]">
                {selectedChat.split('/').pop()?.replace('_', ' ')}
              </span>
              <span className="text-[10px] text-muted-foreground uppercase tracking-tight">
                {status === 'connected' ? 'Attivo ora' : 'Sconnesso'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <Info className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <MoreVertical className="h-5 w-5" />
            </Button>
          </div>
        </header>

        <main className="flex-1 flex flex-col overflow-hidden relative">
          <MessageList />
          <MessageComposer />
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-background overflow-hidden">
      <header className="px-6 pt-6 pb-2 shrink-0">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-black tracking-tight italic">
            <span className="text-primary">Paho</span>Connect
          </h1>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="icon" className="rounded-full h-9 w-9 bg-muted/50 border border-border">
              <Search className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-hidden relative pb-16">
        {activeTab === 'chats' && <ChatListView onSelectChat={handleSelectChat} />}
        {activeTab === 'contacts' && <ContactsView onSelectChat={handleSelectChat} />}
        {activeTab === 'profile' && <ProfileView />}
      </main>

      <MobileNavBar activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}

function AuthGuard() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <AccessScreen />;
  }

  return (
    <MQTTProvider>
      <div className="fixed inset-0 flex items-center justify-center bg-zinc-950">
        <div className="w-full h-full max-w-md bg-background shadow-2xl relative overflow-hidden border-x border-border/50">
          <AppContent />
        </div>
      </div>
    </MQTTProvider>
  );
}

export default function Home() {
  return (
    <AuthProvider>
      <AuthGuard />
    </AuthProvider>
  );
}
