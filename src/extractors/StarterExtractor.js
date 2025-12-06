const ServiceTypeMapping = require('../config/ServiceTypeMapping');
const logger = require('../utils/Logger');

/**
 * Extractor for exposed services (starters)
 */
class StarterExtractor {
  /**
   * Extract exposed service information from a starter
   * @param {object} starter - Starter element from process file
   * @param {string} processName - Name of the process
   * @returns {object} Extracted service information
   */
  extract(starter, processName) {
    const serviceMapping = ServiceTypeMapping.lookup(starter.type);

    const baseInfo = {
      direction: 'EXPOSED',
      category: serviceMapping.category,
      type: serviceMapping.type,
      serviceName: starter.name || 'Unnamed Service',
      processName: processName,
      activityType: starter.type,
      activityName: starter.name
    };

    // Extract specific configuration based on category
    let specificConfig = {};

    switch (serviceMapping.category) {
      case 'SOAP':
        specificConfig = this.extractSoapConfig(starter.config);
        break;

      case 'HTTP':
        specificConfig = this.extractHttpConfig(starter.config);
        break;

      case 'JMS':
        specificConfig = this.extractJmsConfig(starter.config, starter.type);
        break;

      default:
        specificConfig = this.extractGenericConfig(starter.config);
        break;
    }

    return {
      ...baseInfo,
      ...specificConfig,
      rawConfig: JSON.stringify(starter.config)
    };
  }

  /**
   * Extract SOAP service configuration
   * @param {object} config - Starter config
   * @returns {object} SOAP configuration
   */
  extractSoapConfig(config) {
    return {
      soapWsdl: config.wsdlDefinition || config.inputBinding || config.wsdl || null,
      soapService: config.service || config.serviceName || null,
      soapPort: config.port || config.portName || null,
      soapOperation: config.operation || null,
      soapEndpoint: config.endpoint || config.targetEndpoint || null,
      soapAction: config.soapAction || null
    };
  }

  /**
   * Extract HTTP service configuration
   * @param {object} config - Starter config
   * @returns {object} HTTP configuration
   */
  extractHttpConfig(config) {
    return {
      httpMethod: config.method || config.httpMethod || 'POST',
      httpUrl: config.URL || config.uri || config.path || null,
      httpAuth: config.authMethod || config.authenticationType || null,
      httpHeaders: this.parseHeaders(config.headers || config.requestHeaders)
    };
  }

  /**
   * Extract JMS service configuration
   * @param {object} config - Starter config
   * @param {string} activityType - Activity type for determining queue vs topic
   * @returns {object} JMS configuration
   */
  extractJmsConfig(config, activityType) {
    const isQueue = /queue/i.test(activityType);
    const isTopic = /topic/i.test(activityType);

    return {
      jmsDestType: isQueue ? 'Queue' : (isTopic ? 'Topic' : 'Unknown'),
      jmsDestName: config.queueName || config.topicName || config.destinationName || null,
      jmsConnectionRef: config.JMSConnectionSharedConfig ||
                        config.sharedChannel ||
                        config.connectionReference ||
                        null,
      jmsMessageType: config.messageType || config.type || null
    };
  }

  /**
   * Extract generic configuration
   * @param {object} config - Starter config
   * @returns {object} Generic configuration
   */
  extractGenericConfig(config) {
    return {
      notes: 'Unknown service type - check raw config',
      configSummary: this.summarizeConfig(config)
    };
  }

  /**
   * Parse headers to JSON string
   * @param {*} headers - Headers configuration
   * @returns {string|null} JSON string of headers
   */
  parseHeaders(headers) {
    if (!headers) return null;

    try {
      if (typeof headers === 'string') {
        return headers;
      }
      return JSON.stringify(headers);
    } catch (error) {
      logger.debug(`Failed to parse headers: ${error.message}`);
      return String(headers);
    }
  }

  /**
   * Summarize config for unknown types
   * @param {object} config - Configuration object
   * @returns {string} Config summary
   */
  summarizeConfig(config) {
    const keys = Object.keys(config);
    if (keys.length === 0) return 'Empty configuration';

    return `Config keys: ${keys.slice(0, 5).join(', ')}${keys.length > 5 ? '...' : ''}`;
  }
}

module.exports = StarterExtractor;
