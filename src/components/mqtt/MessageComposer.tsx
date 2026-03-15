"use client";

import React, { useState } from 'react';
import { useMQTT } from './MQTTProvider';
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Hash, Zap, Command } from "lucide-react";
import { AIAnalysisBar } from './AIAnalysisBar';

export function MessageComposer() {
  const { status, activeTopic, publish } = useMQTT();
  const [message, setMessage] = useState('');

  const handleSend = () => {
    if (!message.trim() || status !== 'connected') return;
    publish(activeTopic, message.trim());
    setMessage('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="border-t border-border bg-card shadow-2xl relative">
      <AIAnalysisBar content={message} />
      
      <div className="p-4 md:p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium bg-background/50 px-3 py-1.5 rounded-full border border-border">
            <Hash className="h-3.5 w-3.5 text-primary" />
            Topic di destinazione: <span className="text-foreground font-bold">{activeTopic}</span>
          </div>
          <div className="flex items-center gap-3 text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
            <Command className="h-3 w-3" />
            <span className="hidden sm:inline">Invio per trasmettere</span>
          </div>
        </div>

        <div className="relative group">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={status === 'connected' ? `Manda un messaggio a ${activeTopic.split('/').pop()?.replace('_', ' ')}...` : "Connettiti al broker per inviare messaggi..."}
            className="min-h-[100px] resize-none pr-24 bg-background/50 border-border focus:border-primary/50 focus:ring-primary/20 transition-all rounded-xl"
            disabled={status !== 'connected'}
          />
          <div className="absolute bottom-3 right-3 flex items-center gap-2">
            <Button
              onClick={handleSend}
              disabled={!message.trim() || status !== 'connected'}
              size="sm"
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold gap-2 shadow-lg shadow-primary/20 px-4"
            >
              <Zap className="h-3.5 w-3.5" />
              Invia
              <Send className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
