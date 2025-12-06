/**
 * Service Type Mapping Configuration
 * Maps Tibco BW activity types to service categories and types
 */

const SERVICE_MAPPINGS = {
  // ===== EXPOSED SERVICES (Starters) =====

  // SOAP Services
  'com.tibco.plugin.soap.SOAPEventSource': {
    category: 'SOAP',
    type: 'SOAP_EXPOSED',
    name: 'SOAP Service (Exposed)',
    direction: 'EXPOSED'
  },
  'SOAPEventSource': {
    category: 'SOAP',
    type: 'SOAP_EXPOSED',
    name: 'SOAP Service (Exposed)',
    direction: 'EXPOSED'
  },

  // HTTP Services
  'com.tibco.plugin.http.HTTPEventSource': {
    category: 'HTTP',
    type: 'HTTP_EXPOSED',
    name: 'HTTP Service (Exposed)',
    direction: 'EXPOSED'
  },
  'HTTPReceiver': {
    category: 'HTTP',
    type: 'HTTP_EXPOSED',
    name: 'HTTP Receiver',
    direction: 'EXPOSED'
  },

  // JMS Queue Receivers
  'com.tibco.plugin.jms.JMSQueueReceiver': {
    category: 'JMS',
    type: 'JMS_QUEUE_EXPOSED',
    name: 'JMS Queue Receiver',
    direction: 'EXPOSED'
  },
  'JMSQueueReceiver': {
    category: 'JMS',
    type: 'JMS_QUEUE_EXPOSED',
    name: 'JMS Queue Receiver',
    direction: 'EXPOSED'
  },

  // JMS Topic Subscribers
  'com.tibco.plugin.jms.JMSTopicSubscriber': {
    category: 'JMS',
    type: 'JMS_TOPIC_EXPOSED',
    name: 'JMS Topic Subscriber',
    direction: 'EXPOSED'
  },
  'JMSTopicSubscriber': {
    category: 'JMS',
    type: 'JMS_TOPIC_EXPOSED',
    name: 'JMS Topic Subscriber',
    direction: 'EXPOSED'
  },

  // ===== CONSUMED SERVICES (Activities) =====

  // SOAP Client Activities
  'com.tibco.plugin.soap.SOAPSendReceiveActivity': {
    category: 'SOAP',
    type: 'SOAP_CONSUMED',
    name: 'SOAP Request Reply',
    direction: 'CONSUMED'
  },
  'com.tibco.plugin.soap.SOAPRequestReplyActivity': {
    category: 'SOAP',
    type: 'SOAP_CONSUMED',
    name: 'SOAP Request Reply',
    direction: 'CONSUMED'
  },
  'SOAPRequestReply': {
    category: 'SOAP',
    type: 'SOAP_CONSUMED',
    name: 'SOAP Request Reply',
    direction: 'CONSUMED'
  },

  // HTTP Client Activities (REST)
  'com.tibco.plugin.http.client.HttpClientSendActivity': {
    category: 'HTTP',
    type: 'REST_CONSUMED',
    name: 'HTTP Client Request',
    direction: 'CONSUMED'
  },
  'com.tibco.plugin.http.HttpSendActivity': {
    category: 'HTTP',
    type: 'REST_CONSUMED',
    name: 'HTTP Send',
    direction: 'CONSUMED'
  },
  'com.tibco.plugin.http.HttpRequestActivity': {
    category: 'HTTP',
    type: 'REST_CONSUMED',
    name: 'HTTP Request',
    direction: 'CONSUMED'
  },
  'SendHTTPRequest': {
    category: 'HTTP',
    type: 'REST_CONSUMED',
    name: 'Send HTTP Request',
    direction: 'CONSUMED'
  },

  // JMS Queue Send Activities
  'com.tibco.plugin.jms.JMSQueueSendMessage': {
    category: 'JMS',
    type: 'JMS_QUEUE_SEND',
    name: 'JMS Queue Send Message',
    direction: 'CONSUMED'
  },
  'com.tibco.plugin.jms.JMSQueueSender': {
    category: 'JMS',
    type: 'JMS_QUEUE_SEND',
    name: 'JMS Queue Sender',
    direction: 'CONSUMED'
  },
  'JMSQueueSender': {
    category: 'JMS',
    type: 'JMS_QUEUE_SEND',
    name: 'JMS Queue Sender',
    direction: 'CONSUMED'
  },

  // JMS Queue Receive Activities
  'com.tibco.plugin.jms.JMSQueueGetMessage': {
    category: 'JMS',
    type: 'JMS_QUEUE_RECEIVE',
    name: 'JMS Queue Get Message',
    direction: 'CONSUMED'
  },
  'com.tibco.plugin.jms.JMSQueueGetMessageActivity': {
    category: 'JMS',
    type: 'JMS_QUEUE_RECEIVE',
    name: 'JMS Queue Get Message',
    direction: 'CONSUMED'
  },
  'JMSQueueRequestor': {
    category: 'JMS',
    type: 'JMS_QUEUE_RECEIVE',
    name: 'JMS Queue Requestor',
    direction: 'CONSUMED'
  },

  // JMS Topic Publish Activities
  'com.tibco.plugin.jms.JMSTopicPublish': {
    category: 'JMS',
    type: 'JMS_TOPIC_PUBLISH',
    name: 'JMS Topic Publish',
    direction: 'CONSUMED'
  },
  'com.tibco.plugin.jms.JMSTopicPublisher': {
    category: 'JMS',
    type: 'JMS_TOPIC_PUBLISH',
    name: 'JMS Topic Publisher',
    direction: 'CONSUMED'
  },
  'JMSTopicPublisher': {
    category: 'JMS',
    type: 'JMS_TOPIC_PUBLISH',
    name: 'JMS Topic Publisher',
    direction: 'CONSUMED'
  },

  // JDBC Query Activities
  'com.tibco.plugin.jdbc.JDBCQueryActivity': {
    category: 'DATABASE',
    type: 'DB_QUERY',
    name: 'JDBC Query',
    direction: 'CONSUMED'
  },
  'JDBCQuery': {
    category: 'DATABASE',
    type: 'DB_QUERY',
    name: 'JDBC Query',
    direction: 'CONSUMED'
  },

  // JDBC Update Activities
  'com.tibco.plugin.jdbc.JDBCUpdateActivity': {
    category: 'DATABASE',
    type: 'DB_UPDATE',
    name: 'JDBC Update',
    direction: 'CONSUMED'
  },
  'JDBCUpdate': {
    category: 'DATABASE',
    type: 'DB_UPDATE',
    name: 'JDBC Update',
    direction: 'CONSUMED'
  },

  // JDBC Call Procedure Activities
  'com.tibco.plugin.jdbc.JDBCCallActivity': {
    category: 'DATABASE',
    type: 'DB_STORED_PROC',
    name: 'JDBC Call Procedure',
    direction: 'CONSUMED'
  },
  'com.tibco.plugin.jdbc.JDBCCall': {
    category: 'DATABASE',
    type: 'DB_STORED_PROC',
    name: 'JDBC Call Procedure',
    direction: 'CONSUMED'
  },
  'JDBCCall': {
    category: 'DATABASE',
    type: 'DB_STORED_PROC',
    name: 'JDBC Call Procedure',
    direction: 'CONSUMED'
  }
};

/**
 * Lookup service mapping by activity type
 * @param {string} activityType - Tibco activity type string
 * @returns {object} Service mapping or unknown type
 */
function lookup(activityType) {
  if (!activityType) {
    return {
      category: 'UNKNOWN',
      type: 'UNKNOWN',
      name: 'Unknown Activity',
      direction: 'UNKNOWN'
    };
  }

  // Direct lookup
  const mapping = SERVICE_MAPPINGS[activityType];
  if (mapping) {
    return mapping;
  }

  // Partial match for plugin-style names
  for (const [key, value] of Object.entries(SERVICE_MAPPINGS)) {
    if (activityType.includes(key) || key.includes(activityType)) {
      return value;
    }
  }

  // Pattern-based detection as fallback
  if (activityType.match(/soap/i)) {
    return {
      category: 'SOAP',
      type: 'SOAP_UNKNOWN',
      name: activityType,
      direction: 'UNKNOWN'
    };
  }

  if (activityType.match(/http/i)) {
    return {
      category: 'HTTP',
      type: 'HTTP_UNKNOWN',
      name: activityType,
      direction: 'UNKNOWN'
    };
  }

  if (activityType.match(/jms/i)) {
    return {
      category: 'JMS',
      type: 'JMS_UNKNOWN',
      name: activityType,
      direction: 'UNKNOWN'
    };
  }

  if (activityType.match(/jdbc|database|sql/i)) {
    return {
      category: 'DATABASE',
      type: 'DB_UNKNOWN',
      name: activityType,
      direction: 'UNKNOWN'
    };
  }

  return {
    category: 'UNKNOWN',
    type: 'UNKNOWN',
    name: activityType,
    direction: 'UNKNOWN'
  };
}

/**
 * Check if activity type is a service (exposed or consumed)
 * @param {string} activityType - Tibco activity type string
 * @returns {boolean} True if it's a service type
 */
function isServiceType(activityType) {
  const mapping = lookup(activityType);
  return mapping.category !== 'UNKNOWN';
}

module.exports = {
  SERVICE_MAPPINGS,
  lookup,
  isServiceType
};
