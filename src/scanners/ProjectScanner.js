const { glob } = require('glob');
const FileHelper = require('../utils/FileHelper');
const logger = require('../utils/Logger');

/**
 * Scanner for Tibco BW projects
 */
class ProjectScanner {
  constructor() {
    this.fileHelper = new FileHelper();
  }

  /**
   * Scan directory for Tibco BW projects
   * @param {string} rootPath - Root directory to scan
   * @returns {Promise<Array<object>>} Array of project info objects
   */
  async scan(rootPath) {
    logger.info(`Scanning for Tibco BW projects in: ${rootPath}`);

    // Normalize path
    const normalizedPath = this.fileHelper.getAbsolutePath(rootPath);

    // Check if path exists and is a directory
    const isDir = await this.fileHelper.isDirectory(normalizedPath);

    if (!isDir) {
      // If it's a file or doesn't exist, check if it's a project root
      if (this.fileHelper.fileExists(this.fileHelper.joinPath(normalizedPath, 'vcrepo.dat'))) {
        // It's a single project
        return [await this.scanProject(normalizedPath)];
      }
      throw new Error(`Path is not a directory: ${rootPath}`);
    }

    // Look for vcrepo.dat files which mark project roots
    const vcrepoFiles = await glob('**/vcrepo.dat', {
      cwd: normalizedPath,
      absolute: true,
      ignore: ['**/node_modules/**', '**/.git/**', '**/target/**', '**/build/**']
    });

    logger.info(`Found ${vcrepoFiles.length} Tibco BW projects`);

    const projects = [];

    for (const vcrepoPath of vcrepoFiles) {
      const projectRoot = this.fileHelper.getDirName(vcrepoPath);

      try {
        const projectInfo = await this.scanProject(projectRoot);
        projects.push(projectInfo);
      } catch (error) {
        logger.warn(`Failed to scan project at ${projectRoot}: ${error.message}`);
        // Continue with other projects
      }
    }

    return projects;
  }

  /**
   * Scan a single project directory
   * @param {string} projectRoot - Project root directory
   * @returns {Promise<object>} Project info
   */
  async scanProject(projectRoot) {
    logger.debug(`Scanning project: ${projectRoot}`);

    const vcrepoPath = this.fileHelper.joinPath(projectRoot, 'vcrepo.dat');

    // Verify vcrepo.dat exists
    if (!this.fileHelper.fileExists(vcrepoPath)) {
      throw new Error(`vcrepo.dat not found in ${projectRoot}`);
    }

    // Find all .process files
    const processFiles = await glob('**/*.process', {
      cwd: projectRoot,
      absolute: true,
      ignore: ['**/.*', '**/node_modules/**']
    });

    logger.debug(`Found ${processFiles.length} process files in project`);

    // Optional: check for .designtimelibs
    const designtimeLibsPath = this.fileHelper.joinPath(projectRoot, '.designtimelibs');
    const hasDesigntimeLibs = this.fileHelper.fileExists(designtimeLibsPath);

    return {
      root: projectRoot,
      vcrepoPath: vcrepoPath,
      designtimeLibsPath: hasDesigntimeLibs ? designtimeLibsPath : null,
      processFiles: processFiles,
      processCount: processFiles.length
    };
  }

  /**
   * Validate project structure
   * @param {object} projectInfo - Project info
   * @returns {Array<string>} Array of validation errors (empty if valid)
   */
  validate(projectInfo) {
    const errors = [];

    if (!projectInfo.vcrepoPath || !this.fileHelper.fileExists(projectInfo.vcrepoPath)) {
      errors.push('Missing vcrepo.dat file');
    }

    if (!projectInfo.processFiles || projectInfo.processFiles.length === 0) {
      errors.push('No .process files found');
    }

    return errors;
  }
}

module.exports = ProjectScanner;
