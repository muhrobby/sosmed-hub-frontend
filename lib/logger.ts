/**
 * Centralized logging utility
 * Only logs in development mode to prevent information disclosure
 */

const isDev = process.env.NODE_ENV === 'development'

type LogLevel = 'log' | 'error' | 'warn' | 'debug' | 'info'

interface LoggerOptions {
  prefix?: string
  forceLog?: boolean
}

class Logger {
  private prefix: string
  
  constructor(prefix: string = '') {
    this.prefix = prefix ? `[${prefix}]` : ''
  }
  
  private formatMessage(message: unknown): string {
    if (typeof message === 'object') {
      return JSON.stringify(message, null, 2)
    }
    return String(message)
  }
  
  private shouldLog(forceLog?: boolean): boolean {
    return isDev || forceLog === true
  }
  
  log(message: unknown, ...args: unknown[]): void {
    if (this.shouldLog()) {
      console.log(this.prefix, message, ...args)
    }
  }
  
  error(message: unknown, ...args: unknown[]): void {
    // Check if it's a rate limit error - only warn instead of error
    if (typeof message === 'string' && message.includes('Rate limited')) {
      return this.warn(message, ...args)
    }
    
    // Errors are always logged but sanitized in production
    if (isDev) {
      console.error(this.prefix, message, ...args)
    } else {
      // In production, only log a generic error indicator
      console.error(this.prefix, 'An error occurred. Check server logs for details.')
    }
  }
  
  warn(message: unknown, ...args: unknown[]): void {
    if (this.shouldLog()) {
      console.warn(this.prefix, message, ...args)
    }
  }
  
  debug(message: unknown, ...args: unknown[]): void {
    if (this.shouldLog()) {
      console.debug(this.prefix, message, ...args)
    }
  }
  
  info(message: unknown, ...args: unknown[]): void {
    if (this.shouldLog()) {
      console.info(this.prefix, message, ...args)
    }
  }
}

/**
 * Create a namespaced logger
 * @param namespace - The namespace for the logger (e.g., 'AuthProvider', 'API')
 * @returns Logger instance
 */
export function createLogger(namespace: string): Logger {
  return new Logger(namespace)
}

/**
 * Default logger without namespace
 */
export const logger = new Logger()

/**
 * Pre-configured loggers for common use cases
 */
export const authLogger = createLogger('Auth')
export const apiLogger = createLogger('API')
export const routerLogger = createLogger('Router')

export default logger
