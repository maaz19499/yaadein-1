const isDev = process.env.NODE_ENV !== "production";

/**
 * The only place in the UI allowed to call `console`.
 * `debug` and `info` are silent in production; `warn` and `error` always print,
 * so a hook for an error-reporting service can be added here later.
 */
export const logger = {
  debug: (...args: unknown[]): void => {
    if (isDev) console.debug(...args);
  },
  info: (...args: unknown[]): void => {
    if (isDev) console.info(...args);
  },
  warn: (...args: unknown[]): void => {
    console.warn(...args);
  },
  error: (...args: unknown[]): void => {
    console.error(...args);
  },
};
