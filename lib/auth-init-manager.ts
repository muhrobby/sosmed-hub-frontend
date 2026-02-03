/**
 * Global singleton to prevent multiple auth initialization
 * This ensures auth check only happens ONCE across the entire app lifecycle
 */

interface AuthInitState {
  isInitializing: boolean
  isInitialized: boolean
  lastInitTime: number | null
}

class AuthInitManager {
  private state: AuthInitState = {
    isInitializing: false,
    isInitialized: false,
    lastInitTime: null,
  }

  private readonly MIN_INIT_INTERVAL = 10000 // 10 seconds between inits

  /**
   * Check if we can initialize (not already initializing/initialized)
   */
  canInitialize(): boolean {
    // Already initializing
    if (this.state.isInitializing) {
      return false
    }

    // Already initialized recently
    if (this.state.isInitialized && this.state.lastInitTime) {
      const timeSinceLastInit = Date.now() - this.state.lastInitTime
      if (timeSinceLastInit < this.MIN_INIT_INTERVAL) {
        return false
      }
    }

    return true
  }

  /**
   * Atomically check and mark as initializing
   * Returns true if initialization should proceed, false otherwise
   * This prevents the race condition between canInitialize() and startInitialize()
   */
  tryStartInitialize(): boolean {
    // Already initializing
    if (this.state.isInitializing) {
      return false
    }

    // Already initialized recently
    if (this.state.isInitialized && this.state.lastInitTime) {
      const timeSinceLastInit = Date.now() - this.state.lastInitTime
      if (timeSinceLastInit < this.MIN_INIT_INTERVAL) {
        return false
      }
    }

    // Atomically mark as initializing
    this.state.isInitializing = true
    return true
  }

  /**
   * Mark as initializing
   * @deprecated Use tryStartInitialize() instead to avoid race conditions
   */
  startInitialize(): void {
    this.state.isInitializing = true
  }

  /**
   * Mark as initialized
   */
  finishInitialize(): void {
    this.state.isInitializing = false
    this.state.isInitialized = true
    this.state.lastInitTime = Date.now()
  }

  /**
   * Reset initialization state (for logout)
   */
  reset(): void {
    this.state.isInitializing = false
    this.state.isInitialized = false
    this.state.lastInitTime = null
  }

  /**
   * Get current state
   */
  getState(): Readonly<AuthInitState> {
    return { ...this.state }
  }
}

// Global singleton instance
const authInitManager = new AuthInitManager()

export default authInitManager
