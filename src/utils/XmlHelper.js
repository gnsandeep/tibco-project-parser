const { XMLParser } = require('fast-xml-parser');

class XmlHelper {
  constructor() {
    this.defaultOptions = {
      ignoreAttributes: false,
      attributeNamePrefix: '@_',
      parseAttributeValue: false,
      trimValues: true,
      parseTrueNumberOnly: false,
      preserveOrder: false,
      removeNSPrefix: false, // Keep namespace prefixes for identification
      parseTagValue: true,
      cdataPropName: '#text', // CDATA content will be under #text
      textNodeName: '#text',
      ignoreDeclaration: true,
      ignorePiNode: true,
      commentPropName: false
    };
  }

  /**
   * Parse XML string to JavaScript object
   * @param {string} xmlContent - XML content as string
   * @param {object} options - Custom parsing options (merged with defaults)
   * @returns {object} Parsed JavaScript object
   */
  parse(xmlContent, options = {}) {
    const mergedOptions = { ...this.defaultOptions, ...options };
    const parser = new XMLParser(mergedOptions);
    return parser.parse(xmlContent);
  }

  /**
   * Normalize element that could be single object or array
   * @param {*} element - Element to normalize
   * @returns {Array} Always returns an array
   */
  ensureArray(element) {
    if (!element) return [];
    return Array.isArray(element) ? element : [element];
  }

  /**
   * Extract text content from element that might have CDATA
   * @param {*} element - Element to extract text from
   * @returns {string|null} Text content
   */
  extractText(element) {
    if (!element) return null;
    if (typeof element === 'string') return element;
    if (element['#text']) return element['#text'];
    return String(element);
  }

  /**
   * Get attribute value safely
   * @param {object} element - Element to get attribute from
   * @param {string} attrName - Attribute name (without prefix)
   * @returns {*} Attribute value or null
   */
  getAttribute(element, attrName) {
    if (!element) return null;
    return element[`@_${attrName}`] || null;
  }

  /**
   * Find element by namespace and tag name
   * @param {object} root - Root object to search
   * @param {string} namespace - Namespace prefix (e.g., 'pd')
   * @param {string} tagName - Tag name (e.g., 'ProcessDefinition')
   * @returns {*} Found element or null
   */
  findByTag(root, namespace, tagName) {
    if (!root) return null;

    // Try with namespace
    const withNs = root[`${namespace}:${tagName}`];
    if (withNs) return withNs;

    // Try without namespace
    const withoutNs = root[tagName];
    if (withoutNs) return withoutNs;

    return null;
  }

  /**
   * Extract namespace from qualified name
   * @param {string} qualifiedName - Name like 'pd:ProcessDefinition'
   * @returns {object} { namespace, localName }
   */
  parseQualifiedName(qualifiedName) {
    if (!qualifiedName) return { namespace: null, localName: null };

    const parts = qualifiedName.split(':');
    if (parts.length === 2) {
      return { namespace: parts[0], localName: parts[1] };
    }
    return { namespace: null, localName: qualifiedName };
  }
}

module.exports = XmlHelper;
