"use client";

import { useMQTT } from "./MQTTProvider";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Wifi, WifiOff, RefreshCcw, AlertCircle } from "lucide-react";

export function StatusIndicator() {
  const { status } = useMQTT();

  const configs = {
    disconnected: {
      label: "Sconnesso",
      icon: <WifiOff className="h-3 w-3" />,
      className: "bg-muted text-muted-foreground border-transparent",
      dotClass: "bg-muted-foreground"
    },
    connecting: {
      label: "Connessione...",
      icon: <RefreshCcw className="h-3 w-3 animate-spin" />,
      className: "bg-primary/20 text-primary border-primary/30",
      dotClass: "bg-primary animate-pulse"
    },
    connected: {
      label: "Connesso",
      icon: <Wifi className="h-3 w-3" />,
      className: "bg-accent/20 text-accent border-accent/30",
      dotClass: "bg-accent"
    },
    error: {
      label: "Errore",
      icon: <AlertCircle className="h-3 w-3" />,
      className: "bg-destructive/20 text-destructive border-destructive/30",
      dotClass: "bg-destructive"
    }
  };

  const current = configs[status];

  return (
    <div className="flex items-center gap-2">
      <Badge variant="outline" className={cn("flex items-center gap-1.5 px-2 py-0.5 font-medium transition-all duration-300", current.className)}>
        {current.icon}
        <span className="text-[10px] uppercase tracking-wider">{current.label}</span>
      </Badge>
      <div className={cn("h-2 w-2 rounded-full", current.dotClass)} />
    </div>
  );
}
