const FileHelper = require('../utils/FileHelper');
const logger = require('../utils/Logger');

/**
 * Parser for vcrepo.dat files
 * Extracts project metadata like name, version, description
 */
class VcrepoParser {
  constructor() {
    this.fileHelper = new FileHelper();
  }

  /**
   * Parse vcrepo.dat file
   * @param {string} filePath - Path to vcrepo.dat
   * @returns {Promise<object>} Parsed metadata
   */
  async parse(filePath) {
    logger.debug(`Parsing vcrepo.dat: ${filePath}`);

    if (!this.fileHelper.fileExists(filePath)) {
      throw new Error(`vcrepo.dat not found: ${filePath}`);
    }

    const content = await this.fileHelper.readFile(filePath);
    const metadata = this.parseContent(content);

    logger.debug(`Parsed project: ${metadata.projectName}`);
    return metadata;
  }

  /**
   * Parse vcrepo.dat content
   * @param {string} content - File content
   * @returns {object} Parsed metadata
   */
  parseContent(content) {
    const lines = content.split('\n');
    const metadata = {
      projectName: null,
      projectVersion: null,
      versionNumber: null,
      description: null,
      bwVersion: null,
      tibcoRvEncoding: null,
      raw: {}
    };

    for (const line of lines) {
      const trimmedLine = line.trim();

      // Skip empty lines and comments
      if (!trimmedLine || trimmedLine.startsWith('#')) {
        continue;
      }

      // Parse key=value format
      const match = trimmedLine.match(/^(.+?)=(.*)$/);
      if (match) {
        const key = match[1].trim();
        const value = match[2].trim();

        // Store raw key-value
        metadata.raw[key] = value;

        // Map to known fields
        switch (key) {
          case 'string.project.name':
            metadata.projectName = value;
            break;

          case 'string.project.version':
            metadata.projectVersion = value;
            break;

          case 'long.project.version.number':
            metadata.versionNumber = value;
            break;

          case 'string.project.description':
            metadata.description = value;
            break;

          case 'string.project.TIBCO.Rendezvous.Encoding':
            metadata.tibcoRvEncoding = value;
            break;

          // Try to extract BW version from various possible keys
          case 'string.project.bw.version':
          case 'string.bw.version':
          case 'tibco.bw.version':
            metadata.bwVersion = value;
            break;
        }
      }
    }

    // If BW version not explicitly found, try to infer from other fields
    if (!metadata.bwVersion) {
      metadata.bwVersion = this.inferBwVersion(metadata.raw);
    }

    return metadata;
  }

  /**
   * Try to infer BW version from various metadata fields
   * @param {object} raw - Raw key-value pairs
   * @returns {string|null} Inferred BW version or null
   */
  inferBwVersion(raw) {
    // Look for any key containing 'version' or 'bw'
    for (const [key, value] of Object.entries(raw)) {
      if (key.toLowerCase().includes('bw') && key.toLowerCase().includes('version')) {
        return value;
      }

      // Check if value looks like a version number for BW-related keys
      if (key.toLowerCase().includes('tibco') && /^\d+\.\d+/.test(value)) {
        return value;
      }
    }

    // Default to unknown if we can't determine
    return 'Unknown';
  }

  /**
   * Validate parsed metadata
   * @param {object} metadata - Parsed metadata
   * @returns {boolean} True if valid
   */
  validate(metadata) {
    if (!metadata.projectName) {
      logger.warn('vcrepo.dat missing project name');
      return false;
    }
    return true;
  }
}

module.exports = VcrepoParser;
