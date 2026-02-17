import { Queue } from "bullmq";
import IORedis from "bullmq/node_modules/ioredis";
import { env } from "../env";

export const connection = new IORedis(env.REDIS_URL, { maxRetriesPerRequest: null });
export const triageQueue = new Queue("triage", { connection });