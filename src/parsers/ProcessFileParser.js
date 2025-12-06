const FileHelper = require('../utils/FileHelper');
const XmlHelper = require('../utils/XmlHelper');
const logger = require('../utils/Logger');

/**
 * Parser for Tibco BW .process files
 */
class ProcessFileParser {
  constructor() {
    this.fileHelper = new FileHelper();
    this.xmlHelper = new XmlHelper();
  }

  /**
   * Parse a .process file
   * @param {string} filePath - Path to .process file
   * @returns {Promise<object>} Parsed process definition
   */
  async parse(filePath) {
    logger.debug(`Parsing process file: ${filePath}`);

    if (!this.fileHelper.fileExists(filePath)) {
      throw new Error(`Process file not found: ${filePath}`);
    }

    const content = await this.fileHelper.readFile(filePath);
    const parsed = this.xmlHelper.parse(content);

    // Find ProcessDefinition element (may have namespace prefix)
    const processDef = this.findProcessDefinition(parsed);

    if (!processDef) {
      throw new Error(`Invalid process file: missing ProcessDefinition in ${filePath}`);
    }

    const processName = this.xmlHelper.getAttribute(processDef, 'name') ||
                       this.fileHelper.getBaseName(filePath, '.process');

    const result = {
      name: processName,
      description: this.extractDescription(processDef),
      filePath: filePath,
      starters: this.extractStarters(processDef),
      activities: this.extractActivities(processDef),
      rawDefinition: processDef
    };

    logger.debug(`Parsed process "${processName}": ${result.starters.length} starters, ${result.activities.length} activities`);

    return result;
  }

  /**
   * Find ProcessDefinition element with any namespace prefix
   * @param {object} parsed - Parsed XML object
   * @returns {object|null} ProcessDefinition element
   */
  findProcessDefinition(parsed) {
    // Try common namespace prefixes
    const prefixes = ['pd', 'ns', 'tns', 'bw', ''];

    for (const prefix of prefixes) {
      const key = prefix ? `${prefix}:ProcessDefinition` : 'ProcessDefinition';
      if (parsed[key]) {
        return parsed[key];
      }
    }

    // If not found directly, search all top-level keys
    for (const key of Object.keys(parsed)) {
      if (key.endsWith(':ProcessDefinition') || key === 'ProcessDefinition') {
        return parsed[key];
      }
    }

    return null;
  }

  /**
   * Extract description from process definition
   * @param {object} processDef - ProcessDefinition element
   * @returns {string|null} Description
   */
  extractDescription(processDef) {
    // Try to find description with various namespace prefixes
    const descKeys = ['pd:description', 'description', 'ns:description'];

    for (const key of descKeys) {
      if (processDef[key]) {
        return this.xmlHelper.extractText(processDef[key]);
      }
    }

    return null;
  }

  /**
   * Extract starters (exposed services) from process definition
   * @param {object} processDef - ProcessDefinition element
   * @returns {Array<object>} Array of starters
   */
  extractStarters(processDef) {
    const starters = [];

    // Try to find starters with various namespace prefixes
    const starterKeys = ['pd:starter', 'starter', 'ns:starter'];

    for (const key of starterKeys) {
      if (processDef[key]) {
        const starterElements = this.xmlHelper.ensureArray(processDef[key]);

        for (const starter of starterElements) {
          starters.push(this.parseElement(starter, 'starter'));
        }
        break; // Found starters, no need to check other keys
      }
    }

    return starters;
  }

  /**
   * Extract activities (consumed services) from process definition
   * @param {object} processDef - ProcessDefinition element
   * @returns {Array<object>} Array of activities
   */
  extractActivities(processDef) {
    const activities = [];

    // Try to find activities with various namespace prefixes
    const activityKeys = ['pd:activity', 'activity', 'ns:activity'];

    for (const key of activityKeys) {
      if (processDef[key]) {
        const activityElements = this.xmlHelper.ensureArray(processDef[key]);

        for (const activity of activityElements) {
          activities.push(this.parseElement(activity, 'activity'));
        }
        break; // Found activities, no need to check other keys
      }
    }

    return activities;
  }

  /**
   * Parse starter or activity element
   * @param {object} element - Element to parse
   * @param {string} elementType - 'starter' or 'activity'
   * @returns {object} Parsed element
   */
  parseElement(element, elementType) {
    const parsed = {
      name: this.xmlHelper.getAttribute(element, 'name'),
      type: this.xmlHelper.getAttribute(element, 'type'),
      x: this.xmlHelper.getAttribute(element, 'x'),
      y: this.xmlHelper.getAttribute(element, 'y'),
      config: this.extractConfig(element),
      inputBindings: this.extractBindings(element, 'inputBindings'),
      outputBindings: this.extractBindings(element, 'outputBindings')
    };

    return parsed;
  }

  /**
   * Extract config section from element
   * @param {object} element - Element to extract config from
   * @returns {object} Configuration object
   */
  extractConfig(element) {
    // Try to find config with various namespace prefixes
    const configKeys = ['config', 'pd:config', 'ns:config'];

    for (const key of configKeys) {
      if (element[key]) {
        return element[key];
      }
    }

    return {};
  }

  /**
   * Extract input or output bindings
   * @param {object} element - Element to extract bindings from
   * @param {string} bindingType - 'inputBindings' or 'outputBindings'
   * @returns {object|null} Bindings object
   */
  extractBindings(element, bindingType) {
    // Try to find bindings with various namespace prefixes
    const bindingKeys = [
      `pd:${bindingType}`,
      bindingType,
      `ns:${bindingType}`
    ];

    for (const key of bindingKeys) {
      if (element[key]) {
        return element[key];
      }
    }

    return null;
  }
}

module.exports = ProcessFileParser;
