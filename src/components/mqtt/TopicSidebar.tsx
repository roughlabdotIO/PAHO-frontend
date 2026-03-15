"use client";

import React, { useState } from 'react';
import { useMQTT } from './MQTTProvider';
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { 
  Plus, 
  Hash, 
  X, 
  Layers, 
  Activity, 
  Search,
  MessageSquare,
  User,
  Cpu,
  Home
} from "lucide-react";
import { cn } from "@/lib/utils";

export function TopicSidebar() {
  const { subscriptions, activeTopic, setActiveTopic, subscribe, unsubscribe } = useMQTT();
  const [newTopic, setNewTopic] = useState('');
  const [filter, setFilter] = useState('');

  const handleAddTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTopic && !subscriptions.includes(newTopic)) {
      subscribe(newTopic);
      setNewTopic('');
    }
  };

  const getTopicIcon = (topic: string) => {
    if (topic.startsWith('famiglia/')) return <User className="h-4 w-4" />;
    if (topic.startsWith('casa/') || topic.startsWith('dispositivi/')) return <Cpu className="h-4 w-4" />;
    return <Hash className="h-4 w-4" />;
  };

  const formatTopicName = (topic: string) => {
    return topic.split('/').pop()?.replace('_', ' ') || topic;
  };

  const filteredTopics = subscriptions.filter(t => t.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="flex flex-col h-full bg-sidebar border-r border-sidebar-border w-64 md:w-72 shrink-0">
      <div className="p-4 flex items-center justify-between border-b border-sidebar-border bg-sidebar/50 backdrop-blur-sm">
        <h2 className="text-sm font-bold uppercase tracking-widest text-primary flex items-center gap-2">
          <MessageSquare className="h-4 w-4" />
          Stanze / Chat
        </h2>
        <Home className="h-4 w-4 text-muted-foreground" />
      </div>

      <div className="p-3 space-y-3">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input 
            placeholder="Cerca contatto o stanza..." 
            className="h-8 pl-8 bg-background/50 border-sidebar-border text-xs"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>

        <form onSubmit={handleAddTopic} className="flex gap-1">
          <Input 
            placeholder="Nuovo topic/stanza..." 
            className="h-8 bg-background/50 border-sidebar-border text-xs"
            value={newTopic}
            onChange={(e) => setNewTopic(e.target.value)}
          />
          <Button type="submit" size="icon" className="h-8 w-8 bg-primary/20 text-primary hover:bg-primary hover:text-primary-foreground">
            <Plus className="h-4 w-4" />
          </Button>
        </form>
      </div>

      <Separator className="bg-sidebar-border" />

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {filteredTopics.length === 0 ? (
            <div className="p-8 text-center space-y-2 opacity-50">
              <MessageSquare className="h-8 w-8 mx-auto text-muted-foreground" />
              <p className="text-xs">Nessuna stanza attiva.</p>
            </div>
          ) : (
            filteredTopics.map((topic) => (
              <div
                key={topic}
                className={cn(
                  "group relative flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-all duration-200",
                  activeTopic === topic 
                    ? "bg-primary text-primary-foreground shadow-md" 
                    : "hover:bg-sidebar-accent hover:text-accent"
                )}
                onClick={() => setActiveTopic(topic)}
              >
                <div className={cn(
                  "h-8 w-8 rounded-full flex items-center justify-center shrink-0",
                  activeTopic === topic ? "bg-primary-foreground/20" : "bg-muted text-muted-foreground"
                )}>
                  {getTopicIcon(topic)}
                </div>
                <div className="flex-1 overflow-hidden">
                  <div className="text-sm font-bold truncate capitalize">
                    {formatTopicName(topic)}
                  </div>
                  <div className={cn(
                    "text-[10px] truncate opacity-70",
                    activeTopic === topic ? "text-primary-foreground" : "text-muted-foreground"
                  )}>
                    {topic}
                  </div>
                </div>
                {subscriptions.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      unsubscribe(topic);
                    }}
                    className={cn(
                      "opacity-0 group-hover:opacity-100 p-1 rounded transition-all",
                      activeTopic === topic ? "hover:bg-primary-foreground/20" : "hover:bg-destructive/20 hover:text-destructive"
                    )}
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </ScrollArea>

      <div className="p-4 bg-sidebar-accent/50 text-[10px] text-muted-foreground uppercase tracking-widest border-t border-sidebar-border">
        Sessioni Attive: {subscriptions.length}
      </div>
    </div>
  );
}
