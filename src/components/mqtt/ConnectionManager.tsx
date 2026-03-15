"use client";

import React, { useState } from 'react';
import { useMQTT } from './MQTTProvider';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Settings, Server, User, Key, ShieldCheck, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function ConnectionManager() {
  const { status, connect, disconnect } = useMQTT();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hostname, setHostname] = useState('192.168.1.31');
  const [port, setPort] = useState('9001');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [useSSL, setUseSSL] = useState(false);

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await connect({
        hostname,
        port: parseInt(port),
        username: username || undefined,
        password: password || undefined,
        clientId: `paho_${Math.random().toString(16).slice(2, 10)}`,
        useSSL,
      });
      setOpen(false);
      toast({
        title: "Connesso",
        description: `Connessione a ${hostname}:${port} stabilita.`,
      });
    } catch {
      toast({
        variant: "destructive",
        title: "Connessione Fallita",
        description: "Controlla host, porta e credenziali, poi riprova.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSSLToggle = (checked: boolean) => {
    setUseSSL(checked);
    if (checked && port === '9001') setPort('8884');
    if (!checked && port === '8884') setPort('9001');
  };

  if (status === 'connected') {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={disconnect}
        className="gap-2 border-primary/30 hover:bg-primary/10"
      >
        <Server className="h-4 w-4" />
        Disconnetti
      </Button>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="default"
          size="sm"
          className="gap-2 bg-primary hover:bg-primary/90"
          disabled={status === 'connecting'}
        >
          <Settings className="h-4 w-4" />
          {status === 'connecting' ? 'Connessione...' : 'Connetti Broker'}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] border-primary/20 bg-card">
        <form onSubmit={handleConnect}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-primary font-headline">
              <Server className="h-5 w-5" />
              Configurazione Broker MQTT
            </DialogTitle>
            <DialogDescription>
              Connettiti a un broker Mosquitto tramite WebSocket.
              Porta default: <strong>9001</strong> (ws) o <strong>8884</strong> (wss).
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-6">
            {/* Host */}
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="hostname" className="text-right">Host</Label>
              <div className="relative col-span-3">
                <Input
                  id="hostname"
                  value={hostname}
                  onChange={(e) => setHostname(e.target.value)}
                  className="pl-9"
                  placeholder="localhost"
                  required
                />
                <Server className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              </div>
            </div>

            {/* Porta */}
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="port" className="text-right">Porta</Label>
              <div className="relative col-span-3">
                <Input
                  id="port"
                  value={port}
                  onChange={(e) => setPort(e.target.value)}
                  className="pl-9"
                  placeholder="9001"
                  type="number"
                  required
                />
                <ShieldCheck className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              </div>
            </div>

            {/* SSL Toggle */}
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="ssl" className="text-right flex items-center justify-end gap-1">
                <Lock className="h-3 w-3" /> SSL
              </Label>
              <div className="col-span-3 flex items-center gap-3">
                <Switch
                  id="ssl"
                  checked={useSSL}
                  onCheckedChange={handleSSLToggle}
                />
                <span className="text-sm text-muted-foreground">
                  {useSSL ? 'WSS (sicuro)' : 'WS (non cifrato)'}
                </span>
              </div>
            </div>

            {/* Username */}
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="username" className="text-right">Utente</Label>
              <div className="relative col-span-3">
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-9"
                  placeholder="Opzionale"
                />
                <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              </div>
            </div>

            {/* Password */}
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="password" className="text-right">Password</Label>
              <div className="relative col-span-3">
                <Input
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9"
                  type="password"
                  placeholder="Opzionale"
                />
                <Key className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
            >
              {isLoading ? 'Connessione in corso...' : 'Connetti'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
