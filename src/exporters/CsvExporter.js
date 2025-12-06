const { createObjectCsvWriter } = require('csv-writer');
const logger = require('../utils/Logger');

/**
 * CSV Exporter for Tibco BW service information
 */
class CsvExporter {
  constructor() {
    this.schema = this.defineSchema();
  }

  /**
   * Define CSV schema with all columns
   * @returns {Array<object>} CSV header definition
   */
  defineSchema() {
    return [
      // Identifiers
      { id: 'projectId', title: 'Project ID' },
      { id: 'projectName', title: 'Project Name' },
      { id: 'projectVersion', title: 'Project Version' },
      { id: 'bwVersion', title: 'BW Version' },
      { id: 'processId', title: 'Process ID' },
      { id: 'processFilePath', title: 'Process File Path' },
      { id: 'processName', title: 'Process Name' },

      // Service Details
      { id: 'serviceDirection', title: 'Direction' },
      { id: 'serviceCategory', title: 'Category' },
      { id: 'serviceType', title: 'Service Type' },
      { id: 'serviceName', title: 'Service Name' },
      { id: 'activityType', title: 'Activity Type (Technical)' },
      { id: 'activityName', title: 'Activity Name' },

      // SOAP Specific
      { id: 'soapWsdl', title: 'SOAP WSDL Reference' },
      { id: 'soapService', title: 'SOAP Service Name' },
      { id: 'soapPort', title: 'SOAP Port Name' },
      { id: 'soapOperation', title: 'SOAP Operation' },
      { id: 'soapEndpoint', title: 'SOAP Endpoint URL' },
      { id: 'soapAction', title: 'SOAP Action' },

      // HTTP/REST Specific
      { id: 'httpMethod', title: 'HTTP Method' },
      { id: 'httpUrl', title: 'HTTP URL' },
      { id: 'httpAuth', title: 'HTTP Auth Type' },
      { id: 'httpHeaders', title: 'HTTP Headers (JSON)' },

      // JMS Specific
      { id: 'jmsDestType', title: 'JMS Destination Type' },
      { id: 'jmsDestName', title: 'JMS Destination Name' },
      { id: 'jmsConnectionRef', title: 'JMS Connection Name' },
      { id: 'jmsHost', title: 'JMS Server Host' },
      { id: 'jmsPort', title: 'JMS Server Port' },
      { id: 'jmsMessageType', title: 'JMS Message Type' },

      // Database Specific
      { id: 'dbConnectionRef', title: 'DB Connection Name' },
      { id: 'dbHost', title: 'DB Host' },
      { id: 'dbPort', title: 'DB Port' },
      { id: 'dbName', title: 'DB Name' },
      { id: 'dbType', title: 'DB Type' },
      { id: 'dbOperation', title: 'DB Operation Type' },
      { id: 'dbSql', title: 'SQL Statement' },
      { id: 'dbTimeout', title: 'DB Timeout' },

      // Additional
      { id: 'notes', title: 'Notes/Warnings' },
      { id: 'rawConfig', title: 'Raw Config (JSON)' }
    ];
  }

  /**
   * Export services to CSV
   * @param {Array<object>} services - Array of service objects
   * @param {string} outputPath - Output CSV file path
   * @returns {Promise<void>}
   */
  async export(services, outputPath) {
    logger.info(`Exporting ${services.length} services to CSV: ${outputPath}`);

    const csvWriter = createObjectCsvWriter({
      path: outputPath,
      header: this.schema
    });

    // Convert services to CSV rows
    const rows = services.map(service => this.serviceToRow(service));

    await csvWriter.writeRecords(rows);

    logger.success(`Successfully exported ${rows.length} services to ${outputPath}`);
  }

  /**
   * Convert service object to CSV row
   * @param {object} service - Service object
   * @returns {object} CSV row
   */
  serviceToRow(service) {
    // Base row with identifiers and common fields
    const row = {
      projectId: service.projectId || '',
      projectName: service.projectName || '',
      projectVersion: service.projectVersion || '',
      bwVersion: service.bwVersion || '',
      processId: service.processId || '',
      processFilePath: service.processFilePath || '',
      processName: service.processName || '',
      serviceDirection: service.direction || '',
      serviceCategory: service.category || '',
      serviceType: service.type || '',
      serviceName: service.serviceName || '',
      activityType: service.activityType || '',
      activityName: service.activityName || '',
      notes: service.notes || '',
      rawConfig: service.rawConfig || ''
    };

    // Add category-specific fields
    switch (service.category) {
      case 'SOAP':
        row.soapWsdl = service.soapWsdl || '';
        row.soapService = service.soapService || '';
        row.soapPort = service.soapPort || '';
        row.soapOperation = service.soapOperation || '';
        row.soapEndpoint = service.soapEndpoint || '';
        row.soapAction = service.soapAction || '';
        break;

      case 'HTTP':
        row.httpMethod = service.httpMethod || '';
        row.httpUrl = service.httpUrl || '';
        row.httpAuth = service.httpAuth || '';
        row.httpHeaders = service.httpHeaders || '';
        break;

      case 'JMS':
        row.jmsDestType = service.jmsDestType || '';
        row.jmsDestName = service.jmsDestName || '';
        row.jmsConnectionRef = service.jmsConnectionRef || '';
        row.jmsHost = service.jmsHost || '';
        row.jmsPort = service.jmsPort || '';
        row.jmsMessageType = service.jmsMessageType || '';
        break;

      case 'DATABASE':
        row.dbConnectionRef = service.dbConnectionRef || '';
        row.dbHost = service.dbHost || '';
        row.dbPort = service.dbPort || '';
        row.dbName = service.dbName || '';
        row.dbType = service.dbType || '';
        row.dbOperation = service.dbOperation || '';
        row.dbSql = service.dbSql || '';
        row.dbTimeout = service.dbTimeout || '';
        break;
    }

    // Fill in empty values for unused columns
    for (const column of this.schema) {
      if (row[column.id] === undefined) {
        row[column.id] = '';
      }
    }

    return row;
  }
}

module.exports = CsvExporter;
