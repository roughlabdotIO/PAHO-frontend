"use client";

import React from 'react';
import { useMQTT } from '@/components/mqtt/MQTTProvider';
import { ScrollArea } from "@/components/ui/scroll-area";
import { User, Cpu, Hash, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from 'date-fns';
import { it } from 'date-fns/locale';

interface ChatListViewProps {
  onSelectChat: (topic: string) => void;
}

export function ChatListView({ onSelectChat }: ChatListViewProps) {
  const { subscriptions, activeTopic, messages } = useMQTT();

  const getTopicIcon = (topic: string) => {
    if (topic.startsWith('famiglia/')) return <User className="h-5 w-5" />;
    if (topic.startsWith('casa/') || topic.startsWith('dispositivi/')) return <Cpu className="h-5 w-5" />;
    return <Hash className="h-5 w-5" />;
  };

  const getLastMessage = (topic: string) => {
    const topicMsgs = messages.filter(m => m.topic === topic);
    return topicMsgs[topicMsgs.length - 1];
  };

  return (
    <ScrollArea className="h-full">
      <div className="px-4 space-y-1 pb-4">
        <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] px-2 mb-2">Conversazioni Recenti</h3>
        {subscriptions.map((topic) => {
          const lastMsg = getLastMessage(topic);
          const isActive = activeTopic === topic;

          return (
            <div
              key={topic}
              onClick={() => onSelectChat(topic)}
              className={cn(
                "group flex items-center gap-4 p-3 rounded-2xl cursor-pointer transition-all active:scale-95 border border-transparent",
                isActive ? "bg-primary/5 border-primary/10" : "hover:bg-muted/50"
              )}
            >
              <div className={cn(
                "h-14 w-14 rounded-2xl flex items-center justify-center shrink-0 shadow-sm",
                topic.startsWith('famiglia/') ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground border border-border"
              )}>
                {getTopicIcon(topic)}
              </div>
              
              <div className="flex-1 min-w-0 border-b border-border/50 pb-2 group-last:border-none">
                <div className="flex justify-between items-baseline mb-1">
                  <span className="font-bold text-base truncate capitalize">
                    {topic.split('/').pop()?.replace('_', ' ')}
                  </span>
                  {lastMsg && (
                    <span className="text-[10px] text-muted-foreground font-medium">
                      {format(lastMsg.timestamp, 'HH:mm', { locale: it })}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground truncate italic pr-4">
                    {lastMsg ? lastMsg.payload : 'Manda un messaggio...'}
                  </p>
                  <ChevronRight className="h-4 w-4 text-muted-foreground/30 shrink-0" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
}
