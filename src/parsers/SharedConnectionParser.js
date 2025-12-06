const FileHelper = require('../utils/FileHelper');
const XmlHelper = require('../utils/XmlHelper');
const logger = require('../utils/Logger');
const { glob } = require('glob');

/**
 * Parser for shared connection files (.sharedjdbc, .sharedjmscon, etc.)
 */
class SharedConnectionParser {
  constructor() {
    this.fileHelper = new FileHelper();
    this.xmlHelper = new XmlHelper();
    this.connections = {};
  }

  /**
   * Scan and parse all shared connection files in a project
   * @param {string} projectRoot - Project root directory
   * @returns {Promise<object>} Map of connection name to connection details
   */
  async scanProject(projectRoot) {
    logger.debug(`Scanning for shared connections in: ${projectRoot}`);

    this.connections = {};

    // Find all shared connection files
    const jdbcFiles = await glob('**/*.sharedjdbc', {
      cwd: projectRoot,
      absolute: true,
      ignore: ['**/.*']
    });

    const jmsFiles = await glob('**/*.sharedjmscon', {
      cwd: projectRoot,
      absolute: true,
      ignore: ['**/.*']
    });

    // Parse JDBC connections
    for (const file of jdbcFiles) {
      try {
        const connection = await this.parseJdbcConnection(file);
        if (connection) {
          this.connections[connection.name] = connection;
        }
      } catch (error) {
        logger.warn(`Failed to parse JDBC connection ${file}: ${error.message}`);
      }
    }

    // Parse JMS connections
    for (const file of jmsFiles) {
      try {
        const connection = await this.parseJmsConnection(file);
        if (connection) {
          this.connections[connection.name] = connection;
        }
      } catch (error) {
        logger.warn(`Failed to parse JMS connection ${file}: ${error.message}`);
      }
    }

    logger.debug(`Found ${Object.keys(this.connections).length} shared connections`);

    return this.connections;
  }

  /**
   * Parse JDBC shared connection file
   * @param {string} filePath - Path to .sharedjdbc file
   * @returns {Promise<object>} JDBC connection details
   */
  async parseJdbcConnection(filePath) {
    const content = await this.fileHelper.readFile(filePath);
    const parsed = this.xmlHelper.parse(content);

    // The structure may vary, try to find config element
    const config = this.findConfig(parsed);
    if (!config) {
      logger.warn(`Could not find config in JDBC connection file: ${filePath}`);
      return null;
    }

    const connectionName = this.extractConnectionName(filePath, config);

    return {
      name: connectionName,
      type: 'JDBC',
      host: config.host || config.serverName || config.HostName || null,
      port: config.port || config.portNumber || config.PortNumber || null,
      database: config.databaseName || config.dbName || config.sid || config.SID || null,
      dbType: this.detectDbType(config),
      driver: config.dbDriver || config.driver || config.driverClass || null,
      filePath: filePath,
      raw: config
    };
  }

  /**
   * Parse JMS shared connection file
   * @param {string} filePath - Path to .sharedjmscon file
   * @returns {Promise<object>} JMS connection details
   */
  async parseJmsConnection(filePath) {
    const content = await this.fileHelper.readFile(filePath);
    const parsed = this.xmlHelper.parse(content);

    // The structure may vary, try to find config element
    const config = this.findConfig(parsed);
    if (!config) {
      logger.warn(`Could not find config in JMS connection file: ${filePath}`);
      return null;
    }

    const connectionName = this.extractConnectionName(filePath, config);

    return {
      name: connectionName,
      type: 'JMS',
      host: config.providerURL || config.serverURL || config.host || this.extractHostFromUrl(config.providerURL) || null,
      port: config.port || this.extractPortFromUrl(config.providerURL) || null,
      connectionFactory: config.connectionFactory || config.factoryName || null,
      username: config.username || config.userName || null,
      filePath: filePath,
      raw: config
    };
  }

  /**
   * Find config element in parsed XML (handle various structures)
   * @param {object} parsed - Parsed XML
   * @returns {object|null} Config object
   */
  findConfig(parsed) {
    // Try to find config at various levels
    if (parsed.config) return parsed.config;

    // Look for any element containing "config"
    for (const key of Object.keys(parsed)) {
      if (key.toLowerCase().includes('config')) {
        return parsed[key];
      }

      // Check one level deeper
      if (typeof parsed[key] === 'object' && parsed[key].config) {
        return parsed[key].config;
      }
    }

    // Return the whole object if no config found
    return parsed;
  }

  /**
   * Extract connection name from file path or config
   * @param {string} filePath - File path
   * @param {object} config - Configuration object
   * @returns {string} Connection name
   */
  extractConnectionName(filePath, config) {
    // Try to get name from config
    if (config.name) return config.name;
    if (config.connectionName) return config.connectionName;
    if (config['@_name']) return config['@_name'];

    // Use filename without extension
    return this.fileHelper.getBaseName(filePath, this.fileHelper.joinPath(filePath).split('.').pop());
  }

  /**
   * Detect database type from configuration
   * @param {object} config - JDBC config
   * @returns {string} Database type
   */
  detectDbType(config) {
    const driver = (config.dbDriver || config.driver || config.driverClass || '').toLowerCase();
    const url = (config.jdbcUrl || config.url || config.connectionURL || '').toLowerCase();

    if (driver.includes('oracle') || url.includes('oracle')) return 'Oracle';
    if (driver.includes('mysql') || url.includes('mysql')) return 'MySQL';
    if (driver.includes('postgres') || url.includes('postgres')) return 'PostgreSQL';
    if (driver.includes('sqlserver') || url.includes('sqlserver')) return 'SQL Server';
    if (driver.includes('db2') || url.includes('db2')) return 'DB2';
    if (driver.includes('sybase') || url.includes('sybase')) return 'Sybase';

    return 'Unknown';
  }

  /**
   * Extract host from provider URL
   * @param {string} url - Provider URL
   * @returns {string|null} Host
   */
  extractHostFromUrl(url) {
    if (!url) return null;

    try {
      // Handle URLs like tibjmsnaming://hostname:port
      const match = url.match(/\/\/([^:\/]+)/);
      if (match) return match[1];
    } catch (error) {
      logger.debug(`Failed to extract host from URL: ${url}`);
    }

    return null;
  }

  /**
   * Extract port from provider URL
   * @param {string} url - Provider URL
   * @returns {string|null} Port
   */
  extractPortFromUrl(url) {
    if (!url) return null;

    try {
      // Handle URLs like tibjmsnaming://hostname:port
      const match = url.match(/:(\d+)/);
      if (match) return match[1];
    } catch (error) {
      logger.debug(`Failed to extract port from URL: ${url}`);
    }

    return null;
  }

  /**
   * Get connection details by name
   * @param {string} connectionName - Connection reference name
   * @returns {object|null} Connection details or null
   */
  getConnection(connectionName) {
    if (!connectionName) return null;

    // Try exact match
    if (this.connections[connectionName]) {
      return this.connections[connectionName];
    }

    // Try partial match (connection name might have path prefix)
    for (const [name, details] of Object.entries(this.connections)) {
      if (connectionName.includes(name) || name.includes(connectionName)) {
        return details;
      }
    }

    return null;
  }

  /**
   * Get all connections
   * @returns {object} All connections
   */
  getAllConnections() {
    return this.connections;
  }
}

module.exports = SharedConnectionParser;
