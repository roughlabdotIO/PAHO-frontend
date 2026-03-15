"use client";

import React, { useEffect, useState } from 'react';
import { ScrollArea } from "@/components/ui/scroll-area";
import { User, Cpu, UserPlus, MessageSquare, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuth } from '@/context/auth-context';
import { contactsApi, ApiContact } from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';

interface ContactsViewProps {
  onSelectChat: (topic: string) => void;
}

export function ContactsView({ onSelectChat }: ContactsViewProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const token = user?.token ?? null;

  const [contacts, setContacts] = useState<ApiContact[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTopic, setNewTopic] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!token) return;
    contactsApi.list(token)
      .then(setContacts)
      .catch(() => toast({ variant: 'destructive', title: 'Errore', description: 'Impossibile caricare i contatti.' }))
      .finally(() => setIsLoading(false));
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !newName.trim() || !newTopic.trim()) return;
    setIsSaving(true);
    try {
      const created = await contactsApi.add(token, newName.trim(), newTopic.trim());
      setContacts(prev => [...prev, created]);
      setNewName('');
      setNewTopic('');
      setDialogOpen(false);
      toast({ title: 'Contatto aggiunto', description: `${created.name} aggiunto alla rubrica.` });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Errore';
      toast({ variant: 'destructive', title: 'Errore', description: msg });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteContact = async (contact: ApiContact) => {
    if (!token) return;
    try {
      await contactsApi.delete(token, contact.id);
      setContacts(prev => prev.filter(c => c.id !== contact.id));
      toast({ title: 'Contatto rimosso', description: `${contact.name} eliminato dalla rubrica.` });
    } catch {
      toast({ variant: 'destructive', title: 'Errore', description: 'Impossibile eliminare il contatto.' });
    }
  };

  const getIcon = (topic: string) => {
    if (topic.startsWith('famiglia/') || topic.startsWith('persone/')) return User;
    return Cpu;
  };

  return (
    <ScrollArea className="h-full">
      <div className="px-4 space-y-6 pb-4">
        <div className="space-y-2">
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full justify-start gap-3 h-12 rounded-xl border-dashed border-primary/30 text-primary">
                <UserPlus className="h-5 w-5" />
                Aggiungi Nuovo Contatto
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[380px] border-primary/20 bg-card">
              <form onSubmit={handleAddContact}>
                <DialogHeader>
                  <DialogTitle className="text-primary font-headline flex items-center gap-2">
                    <UserPlus className="h-5 w-5" /> Nuovo Contatto
                  </DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-1">
                    <Label htmlFor="c-name">Nome</Label>
                    <Input
                      id="c-name"
                      placeholder="Es. Papà"
                      value={newName}
                      onChange={e => setNewName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="c-topic">Topic MQTT</Label>
                    <Input
                      id="c-topic"
                      placeholder="Es. famiglia/papa"
                      value={newTopic}
                      onChange={e => setNewTopic(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={isSaving} className="w-full">
                    {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Aggiungi'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-4">
          <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] px-2">
            Rubrica Broker
          </h3>

          {isLoading && (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          )}

          {!isLoading && contacts.length === 0 && (
            <p className="text-center text-sm text-muted-foreground py-8">
              Nessun contatto. Aggiungine uno!
            </p>
          )}

          {contacts.map((contact) => {
            const Icon = getIcon(contact.mqtt_topic);
            return (
              <div
                key={contact.id}
                className="flex items-center gap-4 p-2 hover:bg-muted/30 rounded-xl transition-colors"
              >
                <div
                  className="h-12 w-12 rounded-full bg-muted flex items-center justify-center text-muted-foreground border border-border cursor-pointer"
                  onClick={() => onSelectChat(contact.mqtt_topic)}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <div className="flex-1 cursor-pointer" onClick={() => onSelectChat(contact.mqtt_topic)}>
                  <p className="font-bold text-sm">{contact.name}</p>
                  <p className="text-xs text-muted-foreground">{contact.mqtt_topic}</p>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-primary"
                    onClick={() => onSelectChat(contact.mqtt_topic)}
                  >
                    <MessageSquare className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={() => handleDeleteContact(contact)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ScrollArea>
  );
}
