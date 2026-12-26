export const INGEST_MAX_BODY_BYTES = 256 * 1024;

import { z } from "zod";

export const ingestPayloadSchema = z.object({
  url: z
    .string()
    .url()
    .max(2000)
    .regex(/^https?:\/\//i, "Use an http(s) address"),
  site: z.string().min(1).max(200).optional(),
  reason: z.enum(["page_changed", "blocked", "missing_info", "other"]).optional(),
  got: z.record(z.string(), z.unknown()).optional(),
  missing: z.array(z.string().max(120)).max(50).optional(),
  error: z.string().max(8000).optional(),
});
