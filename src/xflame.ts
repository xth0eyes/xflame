import { EventEmitter } from "eventemitter3";
import { fastify as fast, FastifyInstance } from "fastify";
import { Bot } from "grammy";
import { Update } from "grammy/types";
import { XFlameConstructorOptions, XFlameEvents } from "./interfaces.js";

export class XFlame extends EventEmitter {
    private xoptions: XFlameConstructorOptions;
    public fastify: FastifyInstance | null = null;
    public bot: Bot | null = null; 

    constructor(options: XFlameConstructorOptions){
        super();
        this.xoptions = options;
        if (options.mode === "webhook"){
            this.fastify = fast({ logger: options.logger ?? false });
            this.fastify.listen({ host: options.host ?? "0.0.0.0", port: options.port ?? 8443 });
            console.log(`[xflame] running on http://${options.host ?? "0.0.0.0"}:${options.port ?? 8443}`);
            this.getWebhookUpdates();
        } else if (options.mode === "polling") {
            this.bot = new Bot(this.xoptions.token);
            console.log("[xflame] getting updates ...");
            this.getPollingUpdates();
        }
    }

    on<K extends keyof XFlameEvents>(event: K, fn: XFlameEvents[K]): this;
    on(event: string | symbol, fn: (...args: any[]) => void): this;
    on(event: string | symbol, fn: (...args: any[]) => void): this {
        return super.on(event, fn);
    }

    emit<K extends keyof XFlameEvents>(event: K, ...args: Parameters<XFlameEvents[K]>): boolean;
    emit<T extends string | symbol>(event: T, ...args: any[]): boolean;
    emit<T extends string | symbol>(event: T, ...args: any[]): boolean {
        return super.emit(event, ...args);
    }

    private getPollingUpdates(): void {
        this.bot?.on("message", async (msg) => {
            if (super.eventNames().includes("message")){
                super.emit("message", msg.update);
            }
        });
        this.bot?.start({ drop_pending_updates: true });
    }

    private getWebhookUpdates(): void {
        this.fastify?.post(this.xoptions.path ?? "/webhook", async (request, reply) => {
            reply.send("OK");
            if (super.eventNames().includes("message")){
                const up = request.body as Update;
                super.emit("message", up, request, reply);
            }
        });
    }
}
