#!/usr/bin/env node

const { program } = require('commander');
const crypto = require('crypto');
const ProjectScanner = require('./scanners/ProjectScanner');
const VcrepoParser = require('./parsers/VcrepoParser');
const ProcessFileParser = require('./parsers/ProcessFileParser');
const SharedConnectionParser = require('./parsers/SharedConnectionParser');
const StarterExtractor = require('./extractors/StarterExtractor');
const ActivityExtractor = require('./extractors/ActivityExtractor');
const CsvExporter = require('./exporters/CsvExporter');
const FileHelper = require('./utils/FileHelper');
const logger = require('./utils/Logger');

/**
 * Main Tibco Project Parser
 */
class TibcoProjectParser {
  constructor() {
    this.scanner = new ProjectScanner();
    this.vcrepoParser = new VcrepoParser();
    this.processParser = new ProcessFileParser();
    this.sharedConnectionParser = new SharedConnectionParser();
    this.starterExtractor = new StarterExtractor();
    this.activityExtractor = new ActivityExtractor();
    this.csvExporter = new CsvExporter();
    this.fileHelper = new FileHelper();
  }

  /**
   * Parse multiple Tibco BW projects
   * @param {Array<string>} projectPaths - Array of project root paths
   * @param {object} options - Parsing options
   * @returns {Promise<Array<object>>} Array of services
   */
  async parseProjects(projectPaths, options = {}) {
    const allServices = [];
    let totalProjects = 0;
    let totalProcesses = 0;
    let totalServices = 0;

    for (const projectPath of projectPaths) {
      logger.info(`\nProcessing: ${projectPath}`);

      try {
        // Scan for projects in the path
        const projects = await this.scanner.scan(projectPath);

        for (const projectInfo of projects) {
          try {
            totalProjects++;

            // Parse project metadata
            const metadata = await this.parseMetadata(projectInfo);

            // Parse shared connections
            const connections = await this.sharedConnectionParser.scanProject(projectInfo.root);

            // Generate project ID
            const projectId = this.generateProjectId(projectInfo.root);

            // Parse all process files
            for (const processFile of projectInfo.processFiles) {
              try {
                totalProcesses++;

                const services = await this.parseProcessFile(
                  processFile,
                  metadata,
                  projectId,
                  connections
                );

                allServices.push(...services);
                totalServices += services.length;

              } catch (error) {
                logger.error(`Failed to parse process file ${processFile}: ${error.message}`);
                if (!options.continueOnError) throw error;
              }
            }

          } catch (error) {
            logger.error(`Failed to parse project ${projectInfo.root}: ${error.message}`);
            if (!options.continueOnError) throw error;
          }
        }

      } catch (error) {
        logger.error(`Failed to scan path ${projectPath}: ${error.message}`);
        if (!options.continueOnError) throw error;
      }
    }

    logger.info(`\nParsing Summary:`);
    logger.info(`  Total Projects: ${totalProjects}`);
    logger.info(`  Total Processes: ${totalProcesses}`);
    logger.info(`  Total Services: ${totalServices}`);

    return allServices;
  }

  /**
   * Parse project metadata
   * @param {object} projectInfo - Project info from scanner
   * @returns {Promise<object>} Project metadata
   */
  async parseMetadata(projectInfo) {
    const vcrepoData = await this.vcrepoParser.parse(projectInfo.vcrepoPath);

    return {
      name: vcrepoData.projectName,
      version: vcrepoData.projectVersion,
      bwVersion: vcrepoData.bwVersion,
      description: vcrepoData.description
    };
  }

  /**
   * Parse a single process file and extract services
   * @param {string} processFile - Process file path
   * @param {object} metadata - Project metadata
   * @param {string} projectId - Project ID
   * @param {object} connections - Shared connections map
   * @returns {Promise<Array<object>>} Array of services
   */
  async parseProcessFile(processFile, metadata, projectId, connections) {
    const parsed = await this.processParser.parse(processFile);

    const services = [];
    const processId = this.generateProcessId(processFile);

    // Extract exposed services from starters
    for (const starter of parsed.starters) {
      const service = this.starterExtractor.extract(starter, parsed.name);

      if (service) {
        // Enhance service with project and process info
        const enhancedService = this.enhanceService(
          service,
          metadata,
          projectId,
          processId,
          processFile,
          connections
        );

        services.push(enhancedService);
      }
    }

    // Extract consumed services from activities
    for (const activity of parsed.activities) {
      const service = this.activityExtractor.extract(activity, parsed.name);

      if (service) {
        // Enhance service with project and process info
        const enhancedService = this.enhanceService(
          service,
          metadata,
          projectId,
          processId,
          processFile,
          connections
        );

        services.push(enhancedService);
      }
    }

    logger.debug(`Extracted ${services.length} services from ${parsed.name}`);

    return services;
  }

  /**
   * Enhance service with project, process, and connection details
   * @param {object} service - Service object
   * @param {object} metadata - Project metadata
   * @param {string} projectId - Project ID
   * @param {string} processId - Process ID
   * @param {string} processFile - Process file path
   * @param {object} connections - Shared connections
   * @returns {object} Enhanced service
   */
  enhanceService(service, metadata, projectId, processId, processFile, connections) {
    const enhanced = {
      ...service,
      projectId: projectId,
      projectName: metadata.name,
      projectVersion: metadata.version,
      bwVersion: metadata.bwVersion,
      processId: processId,
      processFilePath: processFile
    };

    // Resolve connection details for JMS and Database services
    if (service.category === 'JMS' && service.jmsConnectionRef) {
      const connection = this.sharedConnectionParser.getConnection(service.jmsConnectionRef);
      if (connection) {
        enhanced.jmsHost = connection.host;
        enhanced.jmsPort = connection.port;
      } else {
        enhanced.notes = (enhanced.notes || '') + ` JMS connection '${service.jmsConnectionRef}' not found.`;
      }
    }

    if (service.category === 'DATABASE' && service.dbConnectionRef) {
      const connection = this.sharedConnectionParser.getConnection(service.dbConnectionRef);
      if (connection) {
        enhanced.dbHost = connection.host;
        enhanced.dbPort = connection.port;
        enhanced.dbName = connection.database;
        enhanced.dbType = connection.dbType;
      } else {
        enhanced.notes = (enhanced.notes || '') + ` DB connection '${service.dbConnectionRef}' not found.`;
      }
    }

    return enhanced;
  }

  /**
   * Generate project ID from project path
   * @param {string} projectPath - Project root path
   * @returns {string} Project ID (12-char hash)
   */
  generateProjectId(projectPath) {
    return crypto.createHash('md5')
      .update(projectPath)
      .digest('hex')
      .substring(0, 12);
  }

  /**
   * Generate process ID from process file path
   * @param {string} processFile - Process file path
   * @returns {string} Process ID (12-char hash)
   */
  generateProcessId(processFile) {
    return crypto.createHash('md5')
      .update(processFile)
      .digest('hex')
      .substring(0, 12);
  }
}

// CLI Definition
program
  .name('tibco-parser')
  .description('Parse Tibco Business Works (< v6) projects and extract service information')
  .version('1.0.0')
  .argument('<paths...>', 'Paths to Tibco project directories')
  .option('-o, --output <file>', 'Output CSV file path', 'tibco-services.csv')
  .option('-c, --concurrency <number>', 'Number of concurrent projects to process', '5')
  .option('--continue-on-error', 'Continue processing if a project fails', false)
  .option('-v, --verbose', 'Verbose logging', false)
  .action(async (paths, options) => {
    try {
      // Set verbose logging
      logger.setVerbose(options.verbose);

      logger.info('Tibco Business Works Project Parser v1.0.0');
      logger.info('===========================================\n');

      // Parse projects
      const parser = new TibcoProjectParser();
      const services = await parser.parseProjects(paths, {
        continueOnError: options.continueOnError
      });

      // Export to CSV
      const exporter = new CsvExporter();
      await exporter.export(services, options.output);

      logger.success(`\nDone! Processed ${services.length} services.`);
      logger.success(`Output: ${options.output}`);

      process.exit(0);

    } catch (error) {
      logger.error(`\nFatal error: ${error.message}`);
      if (options.verbose) {
        logger.error(error.stack);
      }
      process.exit(1);
    }
  });

// Parse command line arguments
program.parse();
