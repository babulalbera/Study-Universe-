import type { Platform } from "./data";

// Hub me dikhne wala platform. count = links ki ginti (lock mode me links khaali hoti hain, par ginti dikh sakti hai).
export type HubPlatform = Platform & { count?: number };
