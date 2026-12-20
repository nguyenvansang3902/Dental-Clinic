export const backupId: RegExp;
export const fileId: RegExp;
export function wrap(
  data: Buffer,
  key: string,
  id: string,
  name: string,
): Buffer;
export function unwrap(
  data: Buffer,
  key: string,
  id: string,
  name: string,
): Buffer;
export function validateKeys(keys: string[]): string[];
export function expired(id: string, now?: number): boolean;
export function localDate(now?: number): string;
export function fingerprint(bytes: Buffer | string): string;
export function keyring(
  scope: "demo" | "checks",
  env?: Record<string, string | undefined>,
  allowCreate?: boolean,
): string[];

export function separateKeys(env: Record<string, string | undefined>): {
  demo: string[];
  checks: string[];
};
