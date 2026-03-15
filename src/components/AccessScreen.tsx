"use client";

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ShieldCheck, Key, UserPlus, ArrowRight, Loader2, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from '@/context/auth-context';
import { authApi } from '@/lib/api-client';

type ViewState = 'welcome' | 'enter-code' | 'request-access' | 'waiting' | 'set-profile';

export function AccessScreen() {
  const { login } = useAuth();
  const { toast } = useToast();

  const [view, setView] = useState<ViewState>('welcome');
  const [code, setCode] = useState('');
  const [profileName, setProfileName] = useState('');
  const [requestName, setRequestName] = useState('');
  const [requestNote, setRequestNote] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Passo 1: verifica che il codice non sia vuoto, poi vai a set-profile
  const handleCodeNext = () => {
    if (!code.trim()) return;
    setView('set-profile');
  };

  // Passo 2: chiama l'API reale con code + display_name
  const handleCompleteProfile = async () => {
    if (!profileName.trim()) return;
    setIsLoading(true);
    try {
      const res = await authApi.login(code.trim(), profileName.trim());
      login(res.access_token, {
        id: res.user_id,
        display_name: res.display_name,
        is_admin: res.is_admin,
        avatar_url: null,
      });
      toast({ title: 'Benvenuto!', description: `Sessione avviata come ${res.display_name}.` });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Errore sconosciuto';
      toast({
        variant: 'destructive',
        title: 'Accesso negato',
        description: message,
      });
      // Torna al codice se le credenziali sono errate
      setView('enter-code');
    } finally {
      setIsLoading(false);
    }
  };

  // Richiesta accesso all'admin
  const handleRequestAccess = async () => {
    if (!requestName.trim()) return;
    setIsLoading(true);
    try {
      await authApi.requestAccess(requestName.trim(), requestNote.trim() || undefined);
      setView('waiting');
      toast({
        title: 'Richiesta inviata',
        description: "L'amministratore riceverà la tua richiesta a breve.",
      });
    } catch {
      toast({
        variant: 'destructive',
        title: 'Errore',
        description: 'Impossibile inviare la richiesta. Controlla la connessione.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-background to-background">
      <Card className="w-full max-w-[400px] border-primary/20 shadow-2xl shadow-primary/5">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground shadow-lg rotate-3 mb-2">
            <ShieldCheck className="h-10 w-10" />
          </div>
          <div className="space-y-1">
            <CardTitle className="text-2xl font-black tracking-tight italic">
              <span className="text-primary">Paho</span>Connect
            </CardTitle>
            <CardDescription className="text-muted-foreground font-medium">
              Protocollo di Comunicazione MQTT
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 py-4">

          {view === 'welcome' && (
            <div className="flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-4">
              <Button
                onClick={() => setView('enter-code')}
                className="h-12 text-md font-bold gap-2 bg-primary hover:bg-primary/90"
              >
                <Key className="h-5 w-5" />
                Accedi con il tuo codice
              </Button>
              <Button
                variant="outline"
                onClick={() => setView('request-access')}
                className="h-12 text-md font-bold gap-2 border-primary/30 text-primary hover:bg-primary/5"
              >
                <UserPlus className="h-5 w-5" />
                Richiedi codice di accesso
              </Button>
            </div>
          )}

          {view === 'enter-code' && (
            <div className="space-y-4 animate-in fade-in zoom-in-95">
              <div className="space-y-2">
                <Label htmlFor="code" className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">
                  Inserisci Codice
                </Label>
                <div className="relative">
                  <Input
                    id="code"
                    type="text"
                    placeholder="6 cifre o alfanumerico"
                    className="h-12 pl-10 bg-muted/30 border-primary/20 focus:border-primary/50 text-center tracking-[0.5em] text-lg font-mono"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleCodeNext()}
                    autoFocus
                  />
                  <Key className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Button
                  onClick={handleCodeNext}
                  disabled={!code.trim()}
                  className="h-12 font-bold w-full gap-2"
                >
                  Avanti <ArrowRight className="h-4 w-4" />
                </Button>
                <Button variant="ghost" onClick={() => setView('welcome')} className="text-xs text-muted-foreground hover:text-primary">
                  Torna indietro
                </Button>
              </div>
            </div>
          )}

          {view === 'set-profile' && (
            <div className="space-y-4 animate-in fade-in zoom-in-95">
              <div className="space-y-2">
                <Label htmlFor="profile-name" className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">
                  Il tuo Nome Display
                </Label>
                <div className="relative">
                  <Input
                    id="profile-name"
                    type="text"
                    placeholder="Esempio: Operatore_01"
                    className="h-12 pl-10 bg-muted/30 border-primary/20 focus:border-primary/50"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleCompleteProfile()}
                    autoFocus
                  />
                  <User className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                </div>
                <p className="text-[10px] text-muted-foreground px-1">
                  Questo nome sarà visibile nei pacchetti trasmessi sul broker.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <Button
                  onClick={handleCompleteProfile}
                  disabled={isLoading || !profileName.trim()}
                  className="h-12 font-bold w-full gap-2"
                >
                  {isLoading
                    ? <Loader2 className="h-5 w-5 animate-spin" />
                    : <>Inizia Sessione <ArrowRight className="h-4 w-4" /></>
                  }
                </Button>
                <Button variant="ghost" onClick={() => setView('enter-code')} className="text-xs text-muted-foreground hover:text-primary">
                  Cambia codice
                </Button>
              </div>
            </div>
          )}

          {view === 'request-access' && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="req-name" className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">
                    Nome Completo
                  </Label>
                  <Input
                    id="req-name"
                    placeholder="Il tuo nome"
                    className="h-11 bg-muted/30 border-border"
                    value={requestName}
                    onChange={(e) => setRequestName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="req-note" className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">
                    Motivo della richiesta
                  </Label>
                  <Input
                    id="req-note"
                    placeholder="Esempio: Accesso nodo sensori"
                    className="h-11 bg-muted/30 border-border"
                    value={requestNote}
                    onChange={(e) => setRequestNote(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Button
                  onClick={handleRequestAccess}
                  disabled={isLoading || !requestName.trim()}
                  className="h-12 font-bold w-full gap-2"
                >
                  {isLoading
                    ? <Loader2 className="h-5 w-5 animate-spin" />
                    : <>Invia Richiesta <ArrowRight className="h-4 w-4" /></>
                  }
                </Button>
                <Button variant="ghost" onClick={() => setView('welcome')} className="text-xs text-muted-foreground hover:text-primary">
                  Annulla
                </Button>
              </div>
            </div>
          )}

          {view === 'waiting' && (
            <div className="py-8 text-center space-y-4 animate-in zoom-in-95">
              <div className="mx-auto w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center text-accent">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
              <div className="space-y-2">
                <h3 className="font-bold text-lg">Richiesta in Elaborazione</h3>
                <p className="text-sm text-muted-foreground">
                  La tua richiesta è stata inviata all&apos;amministratore. Riceverai il codice di accesso appena verrai autorizzato.
                </p>
              </div>
              <Button variant="outline" onClick={() => setView('welcome')} className="text-xs border-primary/20">
                Torna alla home
              </Button>
            </div>
          )}

        </CardContent>

        <CardFooter className="justify-center pt-0">
          <p className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-bold">
            Sicurezza End-to-End Attiva
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
