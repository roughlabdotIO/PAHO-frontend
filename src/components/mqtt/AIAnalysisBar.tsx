"use client";

import React, { useState, useEffect } from 'react';
import { analyzeMessageTone, AnalyzeMessageToneOutput } from '@/ai/flows/analyze-message-tone-flow';
import { cn } from "@/lib/utils";
import { Sparkles, AlertTriangle, CheckCircle, Info, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface AIAnalysisBarProps {
  content: string;
}

export function AIAnalysisBar({ content }: AIAnalysisBarProps) {
  const [analysis, setAnalysis] = useState<AnalyzeMessageToneOutput | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    if (!content.trim() || content.length < 5) {
      setAnalysis(null);
      return;
    }

    const timer = setTimeout(async () => {
      setIsAnalyzing(true);
      try {
        const result = await analyzeMessageTone({ message: content });
        setAnalysis(result);
      } catch (err) {
        console.error("AI Analysis failed", err);
      } finally {
        setIsAnalyzing(false);
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [content]);

  if (!content.trim() && !isAnalyzing) return null;

  return (
    <div className="px-4 py-2 bg-primary/5 border-t border-primary/10 transition-all duration-300 animate-in slide-in-from-bottom-2">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-primary font-semibold text-[10px] uppercase tracking-widest shrink-0">
          <Sparkles className={cn("h-3.5 w-3.5", isAnalyzing && "animate-spin")} />
          Analisi del Tono
        </div>
        
        {isAnalyzing ? (
          <div className="text-[10px] text-muted-foreground animate-pulse italic">Analisi del messaggio...</div>
        ) : analysis ? (
          <div className="flex flex-wrap items-center gap-3 overflow-hidden">
            <Badge 
              variant="outline" 
              className={cn(
                "capitalize gap-1.5 px-2 py-0 border-none",
                analysis.tone === 'positive' && "bg-green-500/10 text-green-500",
                analysis.tone === 'negative' && "bg-destructive/10 text-destructive",
                analysis.tone === 'neutral' && "bg-accent/10 text-accent",
              )}
            >
              {analysis.tone === 'positive' && <CheckCircle className="h-3 w-3" />}
              {analysis.tone === 'negative' && <AlertTriangle className="h-3 w-3" />}
              {analysis.tone === 'neutral' && <Info className="h-3 w-3" />}
              {analysis.tone === 'positive' ? 'positivo' : analysis.tone === 'negative' ? 'negativo' : 'neutro'}
            </Badge>
            <p className="text-[11px] text-muted-foreground truncate italic">
              "{analysis.sentiment}"
            </p>
            {analysis.suggestions && analysis.suggestions.length > 0 && (
              <div className="hidden md:flex items-center gap-1.5 text-[10px] bg-accent/10 text-accent px-2 rounded-full border border-accent/20">
                <RefreshCw className="h-2.5 w-2.5" />
                Suggerimento: {analysis.suggestions[0]}
              </div>
            )}
          </div>
        ) : (
          <div className="text-[10px] text-muted-foreground">In scrittura... (minimo 5 caratteri per l'analisi)</div>
        )}
      </div>
    </div>
  );
}
