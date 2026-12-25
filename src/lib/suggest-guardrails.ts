export const DEFAULT_MODEL = "anthropic/claude-sonnet-5.5";
export const MAX_FIELDS = 20;
export const MAX_PAGE_TEXT_CHARS = 20000;
export const SUGGEST_TIMEOUT_MS = 20000;

export function resolveModelId(requested: string | undefined): string {
  const value = requested?.trim() || DEFAULT_MODEL;
  if (!/^[a-z0-9.-]+\/[a-z0-9._:-]+$/i.test(value)) return DEFAULT_MODEL;
  return value;
}
