import type { Queue } from "pg-boss";

/**
 * Every pg-boss queue of the product. Creating a queue is DDL: `pnpm db:migrate` creates them
 * with the owner role; the runtime roles only send, work and schedule.
 */
export const QUEUES: ReadonlyArray<{ name: string; options?: Omit<Queue, "name"> }> = [];
