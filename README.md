# Tibco Business Works Project Parser

A Node.js CLI application to parse Tibco Business Works (version < 6) projects and extract service information for dependency mapping and analysis.

## Features

- **Automatic Project Discovery**: Scans directories for Tibco BW projects (identified by `vcrepo.dat` files)
- **Service Extraction**: Extracts both exposed and consumed services:
  - **SOAP Web Services** (exposed and consumed)
  - **HTTP/REST APIs** (exposed and consumed)
  - **JMS Queues and Topics** (exposed and consumed)
  - **Database/JDBC** (consumed)
- **Shared Connection Resolution**: Parses shared connection files (`.sharedjdbc`, `.sharedjmscon`) and resolves actual server details
- **Detailed CSV Output**: Exports comprehensive service information with unique IDs for dependency mapping
- **Batch Processing**: Process multiple projects in a single run
- **Error Handling**: Continue processing even if some projects fail

## Installation

### Prerequisites

- Node.js v14 or higher
- npm

### Setup

1. Clone or download this repository
2. Install dependencies:

```bash
npm install
```

3. Make the CLI executable (Unix/Linux/Mac):

```bash
chmod +x src/index.js
```

4. (Optional) Link globally for system-wide access:

```bash
npm link
```

## Usage

### Basic Usage

Parse a single Tibco BW project:

```bash
node src/index.js /path/to/tibco/project
```

Or if installed globally:

```bash
tibco-parser /path/to/tibco/project
```

### Parse Multiple Projects

```bash
tibco-parser /path/to/project1 /path/to/project2 /path/to/projects-directory
```

### Specify Output File

```bash
tibco-parser /path/to/project -o output/services.csv
```

### Continue on Errors

Continue processing even if some projects fail:

```bash
tibco-parser /path/to/projects --continue-on-error
```

### Verbose Logging

Enable detailed logging for debugging:

```bash
tibco-parser /path/to/project -v
```

### Full Example

```bash
tibco-parser \\
  /projects/customer-service \\
  /projects/order-processing \\
  /projects/inventory-management \\
  -o reports/all-services.csv \\
  --continue-on-error \\
  -v
```

## CLI Options

| Option | Description | Default |
|--------|-------------|---------|
| `<paths...>` | Paths to Tibco project directories (required) | - |
| `-o, --output <file>` | Output CSV file path | `tibco-services.csv` |
| `-c, --concurrency <number>` | Number of concurrent projects to process | `5` |
| `--continue-on-error` | Continue processing if a project fails | `false` |
| `-v, --verbose` | Verbose logging | `false` |
| `--version` | Show version | - |
| `--help` | Show help | - |

## CSV Output Schema

The generated CSV includes the following columns:

### Identifiers
- **Project ID**: Unique hash-based project identifier
- **Project Name**: Name from vcrepo.dat
- **Project Version**: Version from vcrepo.dat
- **BW Version**: Tibco BW version
- **Process ID**: Unique hash-based process identifier
- **Process File Path**: Absolute path to .process file
- **Process Name**: Name of the process

### Service Information
- **Direction**: EXPOSED | CONSUMED
- **Category**: SOAP | HTTP | JMS | DATABASE
- **Service Type**: Detailed service type
- **Service Name**: Name of the service
- **Activity Type (Technical)**: Full Tibco activity class name
- **Activity Name**: Activity name in the process

### SOAP Services
- **SOAP WSDL Reference**: Path or reference to WSDL
- **SOAP Service Name**: Service name from WSDL
- **SOAP Port Name**: Port name from WSDL
- **SOAP Operation**: Operation being invoked
- **SOAP Endpoint URL**: Target endpoint
- **SOAP Action**: SOAP action header

### HTTP/REST Services
- **HTTP Method**: GET, POST, PUT, DELETE, etc.
- **HTTP URL**: Target URL
- **HTTP Auth Type**: Authentication method
- **HTTP Headers (JSON)**: Request headers as JSON

### JMS Services
- **JMS Destination Type**: Queue | Topic
- **JMS Destination Name**: Queue or topic name
- **JMS Connection Name**: Reference to shared connection
- **JMS Server Host**: Resolved from shared connection
- **JMS Server Port**: Resolved from shared connection
- **JMS Message Type**: Message type (Text, Binary, etc.)

### Database Services
- **DB Connection Name**: Reference to shared connection
- **DB Host**: Resolved from shared connection
- **DB Port**: Resolved from shared connection
- **DB Name**: Database name
- **DB Type**: Oracle, MySQL, PostgreSQL, etc.
- **DB Operation Type**: SELECT, INSERT, UPDATE, DELETE, STORED_PROCEDURE
- **SQL Statement**: SQL query or statement
- **DB Timeout**: Query timeout

### Additional
- **Notes/Warnings**: Warnings about missing connections or parsing issues
- **Raw Config (JSON)**: Full activity configuration as JSON for debugging

## Project Structure

The parser recognizes Tibco BW projects by the presence of a `vcrepo.dat` file in the project root. It will scan for:

- `vcrepo.dat` - Project metadata
- `**/*.process` - Process definition files
- `**/*.sharedjdbc` - Shared JDBC connections
- `**/*.sharedjmscon` - Shared JMS connections
- `.designtimelibs` - Design-time libraries (optional)

## Supported Service Types

### Exposed Services (Starters)

| Service Type | Activity Types |
|--------------|----------------|
| SOAP | `SOAPEventSource`, `com.tibco.plugin.soap.SOAPEventSource` |
| HTTP | `HTTPReceiver`, `com.tibco.plugin.http.HTTPEventSource` |
| JMS Queue | `JMSQueueReceiver`, `com.tibco.plugin.jms.JMSQueueReceiver` |
| JMS Topic | `JMSTopicSubscriber`, `com.tibco.plugin.jms.JMSTopicSubscriber` |

### Consumed Services (Activities)

| Service Type | Activity Types |
|--------------|----------------|
| SOAP | `com.tibco.plugin.soap.SOAPSendReceiveActivity`, `SOAPRequestReply` |
| HTTP/REST | `com.tibco.plugin.http.*Activity`, `SendHTTPRequest` |
| JMS Queue | `com.tibco.plugin.jms.JMSQueueSendMessage`, `JMSQueueSender`, `JMSQueueGetMessage` |
| JMS Topic | `com.tibco.plugin.jms.JMSTopicPublish`, `JMSTopicPublisher` |
| Database | `com.tibco.plugin.jdbc.JDBCQueryActivity`, `JDBCUpdate`, `JDBCCall` |

## Example Output

Sample CSV output:

```csv
Project ID,Project Name,Project Version,BW Version,Process ID,Process Name,Direction,Category,Service Type,Service Name,SOAP Operation,SOAP Endpoint,...
a1b2c3d4e5f6,CustomerService,1.0.0,5.14.0,7h8i9j0k1l2m,ProcessOrder,EXPOSED,SOAP,SOAP_EXPOSED,OrderService,createOrder,http://localhost:8080/OrderService,...
a1b2c3d4e5f6,CustomerService,1.0.0,5.14.0,7h8i9j0k1l2m,ProcessOrder,CONSUMED,DATABASE,DB_QUERY,GetCustomer,,,,,,,,,,,,Oracle,192.168.1.100,1521,PROD_DB,Oracle,SELECT,...
```

## Use Cases

### Dependency Mapping

The CSV output is designed to support dependency mapping applications. Each service has:
- **Project ID**: For grouping services by project
- **Process ID**: For grouping services by process
- **Direction**: To distinguish between exposed and consumed services
- **Detailed endpoint information**: To trace service dependencies

### Migration Planning

- Identify all external service dependencies before migration
- Catalog SOAP services for potential REST migration
- Map database connections for infrastructure planning

### Documentation

- Auto-generate service documentation
- Create service inventory
- Compliance and audit reporting

## Troubleshooting

### "vcrepo.dat not found"

Ensure the path points to a valid Tibco BW project root directory containing a `vcrepo.dat` file.

### "No .process files found"

The project directory should contain `.process` files. Check that you're pointing to the source directory, not a compiled EAR file.

### Missing Connection Details

If JMS or Database connection details are missing in the CSV:
- Ensure `.sharedjdbc` and `.sharedjmscon` files exist in the project
- Check the Notes/Warnings column for connection resolution errors
- Use `--verbose` flag to see detailed parsing logs

### Parse Errors

Use the `--continue-on-error` flag to process other projects even if some fail. Check logs for specific error messages.

## Development

### Project Architecture

```
src/
├── config/          # Service type mappings
├── exporters/       # CSV export logic
├── extractors/      # Service extraction logic
├── parsers/         # XML and metadata parsers
├── scanners/        # Project discovery
├── utils/           # Helper utilities
└── index.js         # Main CLI orchestration
```

### Adding New Service Types

1. Add activity type mappings to `src/config/ServiceTypeMapping.js`
2. Add extraction logic to `src/extractors/StarterExtractor.js` or `ActivityExtractor.js`
3. Update CSV schema in `src/exporters/CsvExporter.js`

## License

MIT

## Support

For issues or questions, please refer to the project documentation or create an issue in the repository.

## Version

1.0.0

---

**Note**: This parser is designed for Tibco Business Works version 5.x and earlier. For BW6+ projects, a different parser may be required.
