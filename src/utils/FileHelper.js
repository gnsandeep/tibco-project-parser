const fs = require('fs').promises;
const path = require('path');
const { existsSync } = require('fs');

class FileHelper {
  /**
   * Read file content as UTF-8 string
   * @param {string} filePath - Absolute file path
   * @returns {Promise<string>} File content
   */
  async readFile(filePath) {
    try {
      return await fs.readFile(filePath, 'utf-8');
    } catch (error) {
      throw new Error(`Failed to read file ${filePath}: ${error.message}`);
    }
  }

  /**
   * Check if file exists
   * @param {string} filePath - File path to check
   * @returns {boolean} True if exists
   */
  fileExists(filePath) {
    return existsSync(filePath);
  }

  /**
   * Check if path is a directory
   * @param {string} dirPath - Path to check
   * @returns {Promise<boolean>} True if directory
   */
  async isDirectory(dirPath) {
    try {
      const stats = await fs.stat(dirPath);
      return stats.isDirectory();
    } catch {
      return false;
    }
  }

  /**
   * Get file basename without extension
   * @param {string} filePath - File path
   * @param {string} ext - Extension to remove (optional)
   * @returns {string} Base name
   */
  getBaseName(filePath, ext) {
    return path.basename(filePath, ext);
  }

  /**
   * Get relative path from base to target
   * @param {string} from - Base path
   * @param {string} to - Target path
   * @returns {string} Relative path
   */
  getRelativePath(from, to) {
    return path.relative(from, to);
  }

  /**
   * Join path segments
   * @param {...string} segments - Path segments
   * @returns {string} Joined path
   */
  joinPath(...segments) {
    return path.join(...segments);
  }

  /**
   * Get directory name from file path
   * @param {string} filePath - File path
   * @returns {string} Directory path
   */
  getDirName(filePath) {
    return path.dirname(filePath);
  }

  /**
   * Normalize file path
   * @param {string} filePath - File path
   * @returns {string} Normalized path
   */
  normalizePath(filePath) {
    return path.normalize(filePath);
  }

  /**
   * Get absolute path
   * @param {string} filePath - File path
   * @returns {string} Absolute path
   */
  getAbsolutePath(filePath) {
    return path.resolve(filePath);
  }
}

module.exports = FileHelper;
