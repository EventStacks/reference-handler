Original documentation: https://raw.githubusercontent.com/asyncapi/spec/refs/heads/master/spec/asyncapi.md

## AsyncAPI Specification v3.0.0

**Key Innovation**: Message-driven API specification that is protocol-agnostic, supporting AMQP, MQTT, WebSockets, Kafka, STOMP, HTTP, Mercure, and more.

**Attribution**: Part of this content has been taken from the great work done by the folks at the [OpenAPI Initiative](https://openapis.org).

## Core Architecture

### Message-Driven vs Request-Response
- **AsyncAPI**: Describes asynchronous, event-driven APIs
- **OpenAPI**: Describes synchronous, request-response APIs
- **Protocol Agnostic**: Works with any messaging protocol
- **Bidirectional**: Applications can be senders, receivers, or both

### Key Concepts

| Concept | Description |
|---------|-------------|
| **Application** | Any computer program that sends/receives messages (microservice, IoT device, etc.) |
| **Channel** | Logical pathway for message exchange |
| **Message** | Information exchanged via channels (contains payload + optional headers) |
| **Operation** | Action performed by application (send/receive) |
| **Server** | Message broker or service enabling communication |

## Reference Object

A simple object to allow referencing other components in the AsyncAPI document, internally and externally.

### Fixed Fields

| Field Name | Type | Description |
|------------|------|-------------|
| $ref | string | **REQUIRED.** The reference identifier. This MUST be in the form of a URI. |

**Note**: AsyncAPI 3.0 Reference Objects follow the same basic structure as OpenAPI but are applied to message-driven contexts.

### Reference Object Examples

#### Internal Reference
```json
{
  "$ref": "#/components/messages/UserSignedUp"
}
```

```yaml
$ref: '#/components/messages/UserSignedUp'
```

#### External Reference
```json
{
  "$ref": "messages.yaml#/UserSignedUp"
}
```

```yaml
$ref: messages.yaml#/UserSignedUp
```

#### Cross-Document Reference
```json
{
  "$ref": "common/events.yaml#/components/messages/BaseEvent"
}
```

```yaml
$ref: common/events.yaml#/components/messages/BaseEvent
```

## Components Object

The Components Object holds a set of reusable objects for different aspects of the AsyncAPI specification.

### Components Object Structure

| Field Name | Type | Description |
|------------|------|-------------|
| schemas | Map[string, Multi Format Schema Object \| Reference Object] | Reusable Schema Objects |
| servers | Map[string, Server Object \| Reference Object] | Reusable Server Objects |
| channels | Map[string, Channel Object \| Reference Object] | Reusable Channel Objects |
| operations | Map[string, Operation Object \| Reference Object] | Reusable Operation Objects |
| messages | Map[string, Message Object \| Reference Object] | Reusable Message Objects |
| securitySchemes | Map[string, Security Scheme Object \| Reference Object] | Reusable Security Scheme Objects |
| parameters | Map[string, Parameter Object \| Reference Object] | Reusable Parameter Objects |
| correlationIds | Map[string, Correlation ID Object \| Reference Object] | Reusable Correlation ID Objects |
| replies | Map[string, Operation Reply Object \| Reference Object] | Reusable Operation Reply Objects |
| replyAddresses | Map[string, Operation Reply Address Object \| Reference Object] | Reusable Reply Address Objects |
| externalDocs | Map[string, External Documentation Object \| Reference Object] | Reusable External Documentation Objects |
| tags | Map[string, Tag Object \| Reference Object] | Reusable Tag Objects |
| operationTraits | Map[string, Operation Trait Object \| Reference Object] | Reusable Operation Traits |
| messageTraits | Map[string, Message Trait Object \| Reference Object] | Reusable Message Traits |
| serverBindings | Map[string, Server Bindings Object \| Reference Object] | Reusable Server Bindings |
| channelBindings | Map[string, Channel Bindings Object \| Reference Object] | Reusable Channel Bindings |
| operationBindings | Map[string, Operation Bindings Object \| Reference Object] | Reusable Operation Bindings |
| messageBindings | Map[string, Message Bindings Object \| Reference Object] | Reusable Message Bindings |

## Multi Format Schema Object

AsyncAPI supports multiple schema formats, not just JSON Schema.

### Fixed Fields

| Field Name | Type | Description |
|------------|------|-------------|
| schemaFormat | string | Schema format. Defaults to `application/vnd.aai.asyncapi+json;version=asyncapi` |
| schema | any | The schema definition |

### Supported Schema Formats

| Format | Description |
|--------|-------------|
| `application/vnd.aai.asyncapi+json;version=asyncapi` | AsyncAPI Schema (default) |
| `application/schema+json;version=draft-07` | JSON Schema Draft 7 |
| `application/schema+yaml;version=draft-07` | JSON Schema Draft 7 (YAML) |
| `application/vnd.apache.avro+json;version=1.9.0` | Apache Avro |
| `application/vnd.apache.avro+yaml;version=1.9.0` | Apache Avro (YAML) |

### Multi Format Schema Examples

#### JSON Schema
```yaml
payload:
  schemaFormat: 'application/schema+json;version=draft-07'
  schema:
    type: object
    properties:
      userId:
        type: string
      timestamp:
        type: string
        format: date-time
```

#### Avro Schema
```yaml
payload:
  schemaFormat: 'application/vnd.apache.avro+json;version=1.9.0'
  schema:
    type: record
    name: UserEvent
    fields:
      - name: userId
        type: string
      - name: timestamp
        type: long
```

## Message Object Structure

Messages are the core of AsyncAPI specifications.

### Fixed Fields

| Field Name | Type | Description |
|------------|------|-------------|
| headers | Multi Format Schema Object \| Reference Object | Schema definition of message headers |
| payload | Multi Format Schema Object \| Reference Object | Schema definition of message payload |
| correlationId | Correlation ID Object \| Reference Object | Definition of correlation ID for message tracing |
| contentType | string | Content type of the message payload |
| name | string | Machine-readable name of the message |
| title | string | Human-readable title of the message |
| summary | string | Short summary of the message |
| description | string | Verbose description of the message |
| tags | [Tag Object] | List of tags for API documentation control |
| externalDocs | External Documentation Object \| Reference Object | Additional external documentation |
| bindings | Message Bindings Object \| Reference Object | Protocol-specific bindings |
| examples | [Message Example Object] | Examples of the message |
| traits | [Message Trait Object \| Reference Object] | List of traits to apply to the message |

## Operation Object Structure

Operations define what an application does with messages.

### Fixed Fields

| Field Name | Type | Description |
|------------|------|-------------|
| action | string | **REQUIRED.** Type of operation: `send` or `receive` |
| channel | Reference Object | **REQUIRED.** Reference to the channel |
| title | string | Human-readable title of the operation |
| summary | string | Short summary of the operation |
| description | string | Verbose description of the operation |
| security | [Security Requirement Object] | Security requirements for the operation |
| tags | [Tag Object] | List of tags for API documentation control |
| externalDocs | External Documentation Object \| Reference Object | Additional external documentation |
| bindings | Operation Bindings Object \| Reference Object | Protocol-specific bindings |
| traits | [Operation Trait Object \| Reference Object] | List of traits to apply |
| messages | [Reference Object] | List of messages for the operation |
| reply | Operation Reply Object \| Reference Object | Definition of reply for request-reply operations |

### Operation Examples

#### Receive Operation
```yaml
operations:
  onUserSignedUp:
    action: receive
    channel:
      $ref: '#/channels/userSignedUp'
    summary: Handle user signup events
    description: Process events when users sign up for the service
    messages:
      - $ref: '#/components/messages/UserSignedUp'
```

#### Send Operation
```yaml
operations:
  sendWelcomeEmail:
    action: send
    channel:
      $ref: '#/channels/emailNotifications'
    summary: Send welcome email
    description: Sends a welcome email to newly registered users
    messages:
      - $ref: '#/components/messages/WelcomeEmail'
```

## Runtime Expressions

Runtime expressions allow values to be defined based on information available within the message.

### Syntax (ABNF)
```text
expression = ( "$message" "." source )
source = ( header-reference | payload-reference )
header-reference = "header" ["#" fragment]
payload-reference = "payload" ["#" fragment]
fragment = a JSON Pointer [RFC 6901]
```

### Runtime Expression Examples

| Source Location | Example Expression | Notes |
|-----------------|-------------------|-------|
| Message Header Property | `$message.header#/MQMD/CorrelId` | Correlation ID from MQMD header |
| Message Payload Property | `$message.payload#/messageId` | Message ID from payload |
| Nested Payload Property | `$message.payload#/user/id` | User ID from nested payload object |

## Traits Merge Mechanism

Traits are merged using JSON Merge Patch algorithm in definition order.

### Merge Rules
1. Traits are applied in the order they are defined
2. A property on a trait MUST NOT override the same property on the target object
3. Target object properties take precedence over trait properties

### Trait Example

**Before applying traits:**
```yaml
description: A longer description.
traits:
  - name: UserSignup
    description: Description from trait.
  - tags:
      - name: user
```

**After applying traits:**
```yaml
name: UserSignup
description: A longer description.  # Original description preserved
tags:
  - name: user
```

## Base URI and Reference Resolution

AsyncAPI follows similar reference resolution rules to OpenAPI:

### Base URI Resolution
1. **Document Location**: Primary source is the document's retrieval URI
2. **Relative References**: Resolved against document location
3. **Fragment Resolution**: Uses JSON Pointer (RFC6901)
4. **Cross-Document**: Support for external AsyncAPI documents

### Reference Resolution Examples

#### Internal Channel Reference
```yaml
asyncapi: 3.0.0
info:
  title: User Service
channels:
  userEvents:
    # Channel definition
operations:
  handleUserSignup:
    action: receive
    channel:
      $ref: '#/channels/userEvents'  # Internal reference
```

#### External Message Reference
```yaml
asyncapi: 3.0.0
info:
  title: Notification Service
operations:
  sendNotification:
    action: send
    channel:
      $ref: '#/channels/notifications'
    messages:
      - $ref: 'common/messages.yaml#/components/messages/EmailNotification'
```

## Key Implementation Considerations

### 1. **Multi-Protocol Support**
- Handle protocol-specific bindings (MQTT, Kafka, AMQP, etc.)
- Support different message patterns (pub/sub, request/reply, etc.)
- Manage protocol-specific authentication and connection details

### 2. **Multi-Format Schema Handling**
- Support multiple schema formats (JSON Schema, Avro, Protobuf, etc.)
- Handle schema format detection and validation
- Provide conversion between schema formats when possible

### 3. **Message-Centric Reference Resolution**
- Resolve references to messages, channels, operations
- Handle message trait composition and inheritance
- Support runtime expression evaluation for correlation IDs

### 4. **Bidirectional Operations**
- Support both send and receive operations
- Handle request-reply patterns with operation replies
- Manage correlation ID tracking across message flows

### 5. **Protocol Bindings**
- Parse and validate protocol-specific bindings
- Support binding-specific reference resolution
- Handle protocol-specific security schemes

### 6. **Trait System**
- Implement JSON Merge Patch for trait composition
- Handle trait inheritance for messages and operations
- Preserve target object property precedence

### 7. **Runtime Expression Support**
- Parse and evaluate runtime expressions
- Support message header and payload references
- Handle JSON Pointer fragment resolution in expressions

### 8. **Cross-Document Composition**
- Support multi-document AsyncAPI descriptions
- Handle external references to channels, messages, operations
- Maintain consistency across document boundaries

### 9. **Security Considerations**
- Validate external reference URLs to prevent SSRF
- Handle protocol-specific security schemes
- Secure runtime expression evaluation

### 10. **Performance Optimization**
- Cache resolved references across documents
- Optimize trait merging for large specifications
- Support streaming for large message schemas

## AsyncAPI vs OpenAPI Differences

| Aspect | AsyncAPI | OpenAPI |
|--------|----------|---------|
| **Paradigm** | Message-driven, asynchronous | Request-response, synchronous |
| **Protocols** | Multi-protocol (MQTT, Kafka, etc.) | Primarily HTTP |
| **Operations** | Send/Receive actions | HTTP methods (GET, POST, etc.) |
| **Core Objects** | Messages, Channels, Operations | Paths, Operations, Responses |
| **Schema Support** | Multi-format (JSON Schema, Avro, etc.) | Primarily JSON Schema |
| **Bindings** | Protocol-specific bindings | HTTP-specific features |
| **Traits** | Message and Operation traits | No trait system |
| **Runtime Expressions** | Message-based expressions | Limited to specific contexts |

## Migration and Compatibility

### From AsyncAPI 2.x to 3.0
- Update specification version
- Migrate channel structure changes
- Update operation definitions
- Handle new multi-format schema support

### Integration with OpenAPI
- Support hybrid APIs (sync + async)
- Share common schema definitions
- Coordinate reference resolution across specifications
- Maintain consistent security models
