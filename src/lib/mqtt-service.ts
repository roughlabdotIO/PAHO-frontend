import mqtt, { MqttClient, IClientOptions } from 'mqtt';

export type MQTTMessage = {
  id: string;
  topic: string;
  payload: string;
  timestamp: Date;
  sender: 'me' | 'remote';
};

export type MQTTConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export type MQTTConfig = {
  hostname: string;
  port: number;
  username?: string;
  password?: string;
  clientId?: string;
  useSSL?: boolean;
};

class MQTTService {
  private client: MqttClient | null = null;
  private status: MQTTConnectionStatus = 'disconnected';
  private subscriptions: Set<string> = new Set();
  private listeners: ((msg: MQTTMessage) => void)[] = [];
  private statusListeners: ((status: MQTTConnectionStatus) => void)[] = [];

  connect(config: MQTTConfig): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.client) {
        this.client.end(true);
        this.client = null;
      }

      this.setStatus('connecting');

      const protocol = config.useSSL ? 'wss' : 'ws';
      const url = `${protocol}://${config.hostname}:${config.port}`;

      const options: IClientOptions = {
        clientId: config.clientId || `paho_${Math.random().toString(16).slice(2, 10)}`,
        username: config.username,
        password: config.password,
        clean: true,
        reconnectPeriod: 5000,
        connectTimeout: 10000,
      };

      this.client = mqtt.connect(url, options);

      const onConnect = () => {
        this.setStatus('connected');
        // Ri-iscrizione ai topic già presenti prima della connessione
        this.subscriptions.forEach(topic => {
          this.client?.subscribe(topic);
        });
        cleanup();
        resolve();
      };

      const onError = (err: Error) => {
        this.setStatus('error');
        cleanup();
        reject(err);
      };

      const cleanup = () => {
        this.client?.off('connect', onConnect);
        this.client?.off('error', onError);
      };

      this.client.once('connect', onConnect);
      this.client.once('error', onError);

      this.client.on('reconnect', () => {
        this.setStatus('connecting');
      });

      this.client.on('close', () => {
        if (this.status === 'connected') {
          this.setStatus('disconnected');
        }
      });

      this.client.on('message', (topic: string, payload: Buffer) => {
        const msg: MQTTMessage = {
          id: Math.random().toString(36).substring(2, 11),
          topic,
          payload: payload.toString('utf8'),
          timestamp: new Date(),
          sender: 'remote',
        };
        this.notifyMessage(msg);
      });
    });
  }

  disconnect() {
    if (this.client) {
      this.client.end(true);
      this.client = null;
    }
    this.setStatus('disconnected');
  }

  getStatus(): MQTTConnectionStatus {
    return this.status;
  }

  subscribe(topic: string) {
    this.subscriptions.add(topic);
    if (this.client && this.status === 'connected') {
      this.client.subscribe(topic);
    }
  }

  unsubscribe(topic: string) {
    this.subscriptions.delete(topic);
    if (this.client && this.status === 'connected') {
      this.client.unsubscribe(topic);
    }
  }

  getSubscriptions(): string[] {
    return Array.from(this.subscriptions);
  }

  publish(topic: string, payload: string, qos: 0 | 1 | 2 = 0) {
    if (!this.client || this.status !== 'connected') return;

    this.client.publish(topic, payload, { qos, retain: false });

    const msg: MQTTMessage = {
      id: Math.random().toString(36).substring(2, 11),
      topic,
      payload,
      timestamp: new Date(),
      sender: 'me',
    };
    this.notifyMessage(msg);
  }

  onMessage(callback: (msg: MQTTMessage) => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  onStatusChange(callback: (status: MQTTConnectionStatus) => void) {
    this.statusListeners.push(callback);
    return () => {
      this.statusListeners = this.statusListeners.filter(l => l !== callback);
    };
  }

  private setStatus(status: MQTTConnectionStatus) {
    this.status = status;
    this.notifyStatus();
  }

  private notifyMessage(msg: MQTTMessage) {
    this.listeners.forEach(l => l(msg));
  }

  private notifyStatus() {
    this.statusListeners.forEach(l => l(this.status));
  }
}

export const mqttClient = new MQTTService();
