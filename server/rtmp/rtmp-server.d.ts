declare module "rtmp-server" {
  import { EventEmitter } from "events";

  export class Server extends EventEmitter {
    constructor(options?: {
      port?: number;
      chunk_size?: number;
      gop_cache?: boolean;
      ping?: number;
      ping_timeout?: number;
    });

    on(event: string, listener: (...args: any[]) => void): this;
    close(): void;
  }

  export interface RTMPClient extends EventEmitter {
    id: string;
    on(event: string, listener: (...args: any[]) => void): this;
    sendStatus(status: any): void;
  }

  export interface RTMPStream extends EventEmitter {
    name: string;
    accept(): void;
    reject(): void;
    on(event: string, listener: (...args: any[]) => void): this;
  }
}
