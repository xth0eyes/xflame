import { Update } from "grammy/types";
import { FastifyRequest, FastifyReply } from "fastify";

export interface XFlameConstructorOptions {
    token: string;
    mode: "webhook" | "polling";
    host?: string;
    port?: number;
    path?: string;
    logger?: boolean;
}

export interface XFlameEvents {
    message: (update: Update, request?: FastifyRequest, reply?: FastifyReply) => void;
}

