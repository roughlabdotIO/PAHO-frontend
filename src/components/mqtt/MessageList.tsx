"use client";

import React, { useEffect, useRef } from 'react';
import { useMQTT } from './MQTTProvider';
import { ScrollArea } from "@/components/ui/scroll-area";
import { format } from "date-fns";
import { it } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { 
  Bot, 
  Terminal, 
  ChevronRight
} from "lucide-react";

export function MessageList() {
  const { messages, activeTopic, status } = useMQTT();
  const scrollRef = useRef<HTMLDivElement>(null);

  const topicMessages = messages.filter(m => m.topic === activeTopic);

  useEffect(() => {
    if (scrollRef.current) {
      const scrollContainer = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [messages, activeTopic]);

  if (status === 'disconnected') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
        <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center text-muted-foreground animate-pulse">
          <Terminal className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold">Uplink Assente</h2>
        <p className="text-sm text-muted-foreground">Collega il broker per visualizzare i messaggi.</p>
      </div>
    );
  }

  return (
    <ScrollArea ref={scrollRef} className="flex-1 p-4 bg-muted/5">
      <div className="space-y-4">
        <div className="flex items-center gap-4 py-4 opacity-30 select-none">
          <div className="flex-1 h-px bg-border" />
          <div className="text-[9px] uppercase tracking-widest font-bold">Inizio Conversazione</div>
          <div className="flex-1 h-px bg-border" />
        </div>

        {topicMessages.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground space-y-3">
            <Bot className="h-10 w-10 mx-auto opacity-20" />
            <p className="text-xs font-medium italic">Canale in ascolto su {activeTopic}</p>
          </div>
        ) : (
          topicMessages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex gap-2 animate-in fade-in slide-in-from-bottom-2",
                msg.sender === 'me' ? "flex-row-reverse" : "flex-row"
              )}
            >
              <div className={cn(
                "flex flex-col gap-1 max-w-[80%]",
                msg.sender === 'me' ? "items-end" : "items-start"
              )}>
                <div className={cn(
                  "px-4 py-2.5 rounded-2xl text-sm shadow-sm",
                  msg.sender === 'me' 
                    ? "bg-primary text-primary-foreground rounded-tr-none" 
                    : "bg-card border border-border rounded-tl-none"
                )}>
                  {msg.payload}
                </div>
                <div className="text-[9px] text-muted-foreground opacity-60 flex items-center gap-1">
                   {format(msg.timestamp, 'HH:mm', { locale: it })}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </ScrollArea>
  );
}
