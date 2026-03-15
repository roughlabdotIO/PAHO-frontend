"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { mqttClient, MQTTConnectionStatus, MQTTMessage, MQTTConfig } from '@/lib/mqtt-service';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/auth-context';
import { topicsApi, messagesApi, ApiTopic } from '@/lib/api-client';

type MQTTContextType = {
  status: MQTTConnectionStatus;
  messages: MQTTMessage[];
  subscriptions: string[];
  activeTopic: string;
  topicMap: Map<string, ApiTopic>;
  setActiveTopic: (topic: string) => void;
  connect: (config: MQTTConfig) => Promise<void>;
  disconnect: () => void;
  publish: (topic: string, message: string, qos?: 0 | 1 | 2) => void;
  subscribe: (topic: string, displayName?: string) => Promise<void>;
  unsubscribe: (topic: string) => Promise<void>;
};

const MQTTContext = createContext<MQTTContextType | undefined>(undefined);

export function MQTTProvider({ children }: { children: React.ReactNode }) {
  const { toast } = useToast();
  const { user } = useAuth();
  const token = user?.token ?? null;

  const [status, setStatus] = useState<MQTTConnectionStatus>(mqttClient.getStatus());
  const [messages, setMessages] = useState<MQTTMessage[]>([]);
  const [subscriptions, setSubscriptions] = useState<string[]>([]);
  const [activeTopic, setActiveTopic] = useState<string>('');
  const [topicMap, setTopicMap] = useState<Map<string, ApiTopic>>(new Map());

  // Tiene traccia dei topic per cui è già stato caricato lo storico
  const loadedHistoryTopics = useRef<Set<string>>(new Set());

  // Carica i topic dal backend al mount
  useEffect(() => {
    if (!token) return;

    topicsApi.list(token)
      .then((apiTopics) => {
        const map = new Map(apiTopics.map(t => [t.topic, t]));
        setTopicMap(map);
        const topicStrings = apiTopics.map(t => t.topic);
        setSubscriptions(topicStrings);
        if (topicStrings.length > 0) setActiveTopic(topicStrings[0]);
        // Registra le sottoscrizioni nel client MQTT (si attiverà alla connessione)
        topicStrings.forEach(t => mqttClient.subscribe(t));
      })
      .catch(() => {
        toast({ variant: 'destructive', title: 'Errore', description: 'Impossibile caricare i topic dal server.' });
      });
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  // Carica lo storico messaggi quando cambia il topic attivo
  useEffect(() => {
    if (!activeTopic || !token || loadedHistoryTopics.current.has(activeTopic)) return;
    loadedHistoryTopics.current.add(activeTopic);

    messagesApi.byTopic(token, activeTopic)
      .then((res) => {
        const historic: MQTTMessage[] = res.messages.map(m => ({
          id: String(m.id),
          topic: m.topic,
          payload: m.payload,
          timestamp: new Date(m.timestamp),
          sender: m.sender_type === 'me' ? 'me' : 'remote',
        }));
        if (historic.length === 0) return;
        setMessages(prev => {
          const existingIds = new Set(prev.map(m => m.id));
          const newOnes = historic.filter(m => !existingIds.has(m.id));
          return [...newOnes, ...prev];
        });
      })
      .catch(() => {
        // storico non disponibile, si procede solo in real-time
      });
  }, [activeTopic, token]);

  // Listener MQTT (messaggi real-time e stato connessione)
  useEffect(() => {
    const unsubStatus = mqttClient.onStatusChange((newStatus) => {
      setStatus(newStatus);
      if (newStatus === 'error') {
        toast({ variant: 'destructive', title: 'Errore MQTT', description: 'Connessione al broker fallita.' });
      }
      if (newStatus === 'disconnected') {
        toast({ title: 'Disconnesso', description: 'Connessione al broker MQTT chiusa.' });
      }
    });

    const unsubMessages = mqttClient.onMessage((msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      unsubStatus();
      unsubMessages();
    };
  }, [toast]);

  const handleConnect = async (config: MQTTConfig) => {
    await mqttClient.connect(config);
  };

  const handleDisconnect = () => {
    mqttClient.disconnect();
    setMessages([]);
  };

  const handleSubscribe = async (topic: string, displayName?: string) => {
    if (!token || subscriptions.includes(topic)) return;
    try {
      const apiTopic = await topicsApi.add(token, topic, displayName);
      setTopicMap(prev => new Map(prev).set(topic, apiTopic));
      setSubscriptions(prev => [...prev, topic]);
      mqttClient.subscribe(topic);
      setActiveTopic(topic);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Errore';
      toast({ variant: 'destructive', title: 'Errore aggiunta topic', description: msg });
    }
  };

  const handleUnsubscribe = async (topic: string) => {
    if (!token) return;
    const apiTopic = topicMap.get(topic);
    try {
      if (apiTopic) await topicsApi.remove(token, apiTopic.id);
      setTopicMap(prev => { const m = new Map(prev); m.delete(topic); return m; });
      setSubscriptions(prev => prev.filter(t => t !== topic));
      mqttClient.unsubscribe(topic);
      if (activeTopic === topic) {
        const remaining = mqttClient.getSubscriptions();
        setActiveTopic(remaining[0] || '');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Errore';
      toast({ variant: 'destructive', title: 'Errore rimozione topic', description: msg });
    }
  };

  const handlePublish = (topic: string, message: string, qos: 0 | 1 | 2 = 0) => {
    mqttClient.publish(topic, message, qos);
  };

  return (
    <MQTTContext.Provider
      value={{
        status,
        messages,
        subscriptions,
        activeTopic,
        topicMap,
        setActiveTopic,
        connect: handleConnect,
        disconnect: handleDisconnect,
        publish: handlePublish,
        subscribe: handleSubscribe,
        unsubscribe: handleUnsubscribe,
      }}
    >
      {children}
    </MQTTContext.Provider>
  );
}

export function useMQTT() {
  const context = useContext(MQTTContext);
  if (context === undefined) {
    throw new Error('useMQTT must be used within a MQTTProvider');
  }
  return context;
}
