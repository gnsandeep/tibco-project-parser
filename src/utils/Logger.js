class Logger {
  constructor(verbose = false) {
    this.verbose = verbose;
    this.levels = {
      ERROR: 0,
      WARN: 1,
      INFO: 2,
      DEBUG: 3
    };
    this.currentLevel = verbose ? this.levels.DEBUG : this.levels.INFO;
  }

  /**
   * Set logging level
   * @param {boolean} verbose - Enable verbose logging
   */
  setVerbose(verbose) {
    this.verbose = verbose;
    this.currentLevel = verbose ? this.levels.DEBUG : this.levels.INFO;
  }

  /**
   * Log error message
   * @param {string} message - Message to log
   * @param {...any} args - Additional arguments
   */
  error(message, ...args) {
    if (this.currentLevel >= this.levels.ERROR) {
      console.error(`[ERROR] ${message}`, ...args);
    }
  }

  /**
   * Log warning message
   * @param {string} message - Message to log
   * @param {...any} args - Additional arguments
   */
  warn(message, ...args) {
    if (this.currentLevel >= this.levels.WARN) {
      console.warn(`[WARN] ${message}`, ...args);
    }
  }

  /**
   * Log info message
   * @param {string} message - Message to log
   * @param {...any} args - Additional arguments
   */
  info(message, ...args) {
    if (this.currentLevel >= this.levels.INFO) {
      console.log(`[INFO] ${message}`, ...args);
    }
  }

  /**
   * Log debug message
   * @param {string} message - Message to log
   * @param {...any} args - Additional arguments
   */
  debug(message, ...args) {
    if (this.currentLevel >= this.levels.DEBUG) {
      console.log(`[DEBUG] ${message}`, ...args);
    }
  }

  /**
   * Log success message (always shown)
   * @param {string} message - Message to log
   * @param {...any} args - Additional arguments
   */
  success(message, ...args) {
    console.log(`[SUCCESS] ${message}`, ...args);
  }
}

// Export singleton instance
module.exports = new Logger();
