const ServiceTypeMapping = require('../config/ServiceTypeMapping');
const logger = require('../utils/Logger');

/**
 * Extractor for consumed services (activities)
 */
class ActivityExtractor {
  /**
   * Extract consumed service information from an activity
   * @param {object} activity - Activity element from process file
   * @param {string} processName - Name of the process
   * @returns {object|null} Extracted service information or null if not a service
   */
  extract(activity, processName) {
    const serviceMapping = ServiceTypeMapping.lookup(activity.type);

    // Skip if not a recognized service type
    if (serviceMapping.category === 'UNKNOWN') {
      logger.debug(`Skipping non-service activity: ${activity.type}`);
      return null;
    }

    const baseInfo = {
      direction: 'CONSUMED',
      category: serviceMapping.category,
      type: serviceMapping.type,
      serviceName: activity.name || 'Unnamed Service',
      processName: processName,
      activityType: activity.type,
      activityName: activity.name
    };

    // Extract specific configuration based on category
    let specificConfig = {};

    switch (serviceMapping.category) {
      case 'SOAP':
        specificConfig = this.extractSoapConfig(activity.config);
        break;

      case 'HTTP':
        specificConfig = this.extractHttpConfig(activity.config);
        break;

      case 'JMS':
        specificConfig = this.extractJmsConfig(activity.config, activity.type);
        break;

      case 'DATABASE':
        specificConfig = this.extractDatabaseConfig(activity.config, activity.type);
        break;

      default:
        specificConfig = this.extractGenericConfig(activity.config);
        break;
    }

    return {
      ...baseInfo,
      ...specificConfig,
      rawConfig: JSON.stringify(activity.config)
    };
  }

  /**
   * Extract SOAP client configuration
   * @param {object} config - Activity config
   * @returns {object} SOAP configuration
   */
  extractSoapConfig(config) {
    return {
      soapWsdl: config.wsdlDefinition || config.inputBinding || config.wsdl || null,
      soapService: config.service || config.serviceName || null,
      soapPort: config.port || config.portName || null,
      soapOperation: config.operation || config.operationName || null,
      soapEndpoint: config.endpoint || config.targetEndpoint || config.endpointURL || null,
      soapAction: config.soapAction || null
    };
  }

  /**
   * Extract HTTP/REST client configuration
   * @param {object} config - Activity config
   * @returns {object} HTTP configuration
   */
  extractHttpConfig(config) {
    return {
      httpMethod: config.httpMethod || config.method || config.verb || 'GET',
      httpUrl: config.URL || config.uri || config.url || config.endpoint || null,
      httpAuth: config.authMethod || config.authenticationType || config.auth || null,
      httpHeaders: this.parseHeaders(config.headers || config.requestHeaders)
    };
  }

  /**
   * Extract JMS configuration
   * @param {object} config - Activity config
   * @param {string} activityType - Activity type
   * @returns {object} JMS configuration
   */
  extractJmsConfig(config, activityType) {
    const isQueue = /queue/i.test(activityType);
    const isTopic = /topic/i.test(activityType);

    return {
      jmsDestType: isQueue ? 'Queue' : (isTopic ? 'Topic' : 'Unknown'),
      jmsDestName: config.queueName || config.topicName || config.destinationName || config.destination || null,
      jmsConnectionRef: config.JMSConnectionSharedConfig ||
                        config.sharedChannel ||
                        config.connectionReference ||
                        config.sessionName ||
                        null,
      jmsMessageType: config.messageType || config.type || null
    };
  }

  /**
   * Extract database/JDBC configuration
   * @param {object} config - Activity config
   * @param {string} activityType - Activity type
   * @returns {object} Database configuration
   */
  extractDatabaseConfig(config, activityType) {
    const sqlStatement = this.extractSqlStatement(config);
    const operationType = this.detectDbOperation(sqlStatement, activityType);

    return {
      dbConnectionRef: config.jdbcSharedConfig ||
                       config.sharedConfig ||
                       config.connectionReference ||
                       config.dataSource ||
                       null,
      dbOperation: operationType,
      dbSql: sqlStatement,
      dbTimeout: config.timeout || config.queryTimeout || null
    };
  }

  /**
   * Extract SQL statement from config
   * @param {object} config - Activity config
   * @returns {string|null} SQL statement
   */
  extractSqlStatement(config) {
    let sql = config.statement || config.query || config.sqlStatement || config.sql;

    if (!sql) return null;

    // Handle CDATA or text node
    if (typeof sql === 'object') {
      if (sql['#text']) {
        sql = sql['#text'];
      } else {
        sql = JSON.stringify(sql);
      }
    }

    // Trim and clean up SQL
    sql = String(sql).trim();

    // Limit length for CSV (keep first 500 chars)
    if (sql.length > 500) {
      sql = sql.substring(0, 500) + '...';
    }

    return sql;
  }

  /**
   * Detect database operation type from SQL or activity type
   * @param {string} sql - SQL statement
   * @param {string} activityType - Activity type
   * @returns {string} Operation type
   */
  detectDbOperation(sql, activityType) {
    // Check activity type first
    if (/query/i.test(activityType)) return 'SELECT';
    if (/update/i.test(activityType)) return 'UPDATE';
    if (/call/i.test(activityType)) return 'STORED_PROCEDURE';

    // Parse SQL if available
    if (!sql) return 'UNKNOWN';

    const upperSql = sql.toUpperCase().trim();

    if (upperSql.startsWith('SELECT')) return 'SELECT';
    if (upperSql.startsWith('INSERT')) return 'INSERT';
    if (upperSql.startsWith('UPDATE')) return 'UPDATE';
    if (upperSql.startsWith('DELETE')) return 'DELETE';
    if (upperSql.startsWith('CALL') || upperSql.startsWith('EXEC')) return 'STORED_PROCEDURE';
    if (upperSql.startsWith('CREATE')) return 'CREATE';
    if (upperSql.startsWith('ALTER')) return 'ALTER';
    if (upperSql.startsWith('DROP')) return 'DROP';

    return 'UNKNOWN';
  }

  /**
   * Extract generic configuration
   * @param {object} config - Activity config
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

module.exports = ActivityExtractor;
