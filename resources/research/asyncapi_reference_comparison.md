# AsyncAPI Reference Handling: Version Comparison

## Overview

This document compares reference handling mechanisms between AsyncAPI 2.0-2.6 and AsyncAPI 3.0, highlighting key differences in syntax, capabilities, and implementation requirements.

## Core Reference Foundation

### AsyncAPI 2.0-2.6
- **Foundation**: Based on [JSON Reference specification (draft-pbryan-zyp-json-ref-03)](https://tools.ietf.org/html/draft-pbryan-zyp-json-ref-03)
- **Stability**: Reference handling unchanged across all 2.x versions (2.0 through 2.6)
- **Authority**: Uses JSON Reference specification rules exclusively (NOT JSON Schema rules)

### AsyncAPI 3.0
- **Foundation**: Follows similar basic structure as OpenAPI but applied to message-driven contexts
- **Evolution**: Enhanced reference capabilities for message-driven architectures
- **Authority**: Maintains JSON Reference foundation with AsyncAPI-specific extensions

## Reference Object Structure

### AsyncAPI 2.0-2.6

| Field Name | Type | Description |
|------------|------|-------------|
| $ref | string | **REQUIRED.** The reference string |

**Key Constraints:**
- Cannot be extended with additional properties
- Any additional properties SHALL be ignored
- Must only refer to schemas formatted in JSON or YAML

### AsyncAPI 3.0

| Field Name | Type | Description |
|------------|------|-------------|
| $ref | string | **REQUIRED.** The reference identifier (must be URI form) |

**Key Enhancements:**
- More explicit URI requirement
- Enhanced context for message-driven components
- Broader application beyond just schemas

## Reference Scope and Targets

### AsyncAPI 2.0-2.6
**Limited Scope:**
- Primarily for schema references
- Format restriction: JSON/YAML schemas only
- Basic component referencing

**Typical Targets:**
```yaml
# Schema references
$ref: '#/components/schemas/Pet'
$ref: 'Pet.yaml'
$ref: 'definitions.json#/Pet'
```

### AsyncAPI 3.0
**Expanded Scope:**
- Messages, channels, operations, servers
- Security schemes, parameters, correlation IDs
- Operation replies, external documentation, tags
- Traits (operation traits, message traits)
- Protocol-specific bindings

**Enhanced Targets:**
```yaml
# Message references
$ref: '#/components/messages/UserSignedUp'

# Channel references  
$ref: '#/channels/userEvents'

# External message reference
$ref: 'common/messages.yaml#/components/messages/EmailNotification'

# Cross-document references
$ref: 'common/events.yaml#/components/messages/BaseEvent'
```

## Components Object Differences

### AsyncAPI 2.0-2.6
**Basic Components:**
- Schemas
- Messages  
- Security schemes
- Parameters
- Correlation IDs
- Operation traits
- Message traits
- Server bindings
- Channel bindings
- Operation bindings
- Message bindings

### AsyncAPI 3.0
**Extended Components:**
All 2.x components PLUS:
- **servers**: Reusable Server Objects
- **channels**: Reusable Channel Objects  
- **operations**: Reusable Operation Objects
- **replies**: Reusable Operation Reply Objects
- **replyAddresses**: Reusable Reply Address Objects
- **externalDocs**: Reusable External Documentation Objects
- **tags**: Reusable Tag Objects

## Schema Format Support

### AsyncAPI 2.0-2.6
**Format Restrictions:**
- JSON Schema only
- YAML representation of JSON Schema
- Limited to traditional JSON Schema formats

### AsyncAPI 3.0
**Multi-Format Schema Support:**
- **Default**: `application/vnd.aai.asyncapi+json;version=asyncapi`
- **JSON Schema**: `application/schema+json;version=draft-07`
- **JSON Schema YAML**: `application/schema+yaml;version=draft-07`  
- **Apache Avro**: `application/vnd.apache.avro+json;version=1.9.0`
- **Apache Avro YAML**: `application/vnd.apache.avro+yaml;version=1.9.0`

**Multi-Format Schema Object:**
```yaml
payload:
  schemaFormat: 'application/schema+json;version=draft-07'
  schema:
    type: object
    properties:
      userId:
        type: string
```

## Runtime Expressions

### AsyncAPI 2.0-2.6
**Limited Support:**
- Basic correlation ID support
- Simple message property references
- No standardized runtime expression syntax

### AsyncAPI 3.0
**Advanced Runtime Expressions:**
**Syntax (ABNF):**
```text
expression = ( "$message" "." source )
source = ( header-reference | payload-reference )
header-reference = "header" ["#" fragment]
payload-reference = "payload" ["#" fragment]
fragment = a JSON Pointer [RFC 6901]
```

**Examples:**
| Source Location | Expression | Purpose |
|-----------------|------------|---------|
| Message Header | `$message.header#/MQMD/CorrelId` | Correlation ID from MQMD header |
| Message Payload | `$message.payload#/messageId` | Message ID from payload |
| Nested Payload | `$message.payload#/user/id` | User ID from nested object |

## Traits System

### AsyncAPI 2.0-2.6
**Basic Traits:**
- Message traits
- Operation traits  
- Simple inheritance model
- Limited composition capabilities

### AsyncAPI 3.0
**Enhanced Traits System:**
**Merge Mechanism:** JSON Merge Patch algorithm in definition order

**Merge Rules:**
1. Traits applied in definition order
2. Trait properties MUST NOT override target object properties
3. Target object properties take precedence

**Example:**
```yaml
# Before applying traits
description: A longer description.
traits:
  - name: UserSignup
    description: Description from trait.
  - tags:
      - name: user

# After applying traits  
name: UserSignup
description: A longer description.  # Original preserved
tags:
  - name: user
```

## Operation-Centric References

### AsyncAPI 2.0-2.6
**Channel-Centric Model:**
- References primarily within channel definitions
- Operations defined within channels
- Limited operation reusability

### AsyncAPI 3.0
**Operation-Centric Model:**
- Operations as first-class reusable components
- Channel references within operations
- Enhanced operation composition

**Operation Reference Example:**
```yaml
operations:
  onUserSignedUp:
    action: receive
    channel:
      $ref: '#/channels/userSignedUp'
    messages:
      - $ref: '#/components/messages/UserSignedUp'
```

## Security and Validation

### AsyncAPI 2.0-2.6
**Basic Security:**
- External reference URL validation
- File path sanitization
- Resolution timeouts
- Content validation for JSON/YAML

### AsyncAPI 3.0
**Enhanced Security:**
- All 2.x security measures PLUS:
- Multi-format schema validation
- Protocol-specific security schemes
- Runtime expression security
- Cross-document composition validation

## Implementation Complexity

### AsyncAPI 2.0-2.6
**Implementation Requirements:**
- JSON Reference compliance (RFC draft-03)
- Basic URI resolution
- JSON Pointer fragment resolution
- YAML/JSON interoperability
- Circular reference detection

### AsyncAPI 3.0
**Enhanced Implementation Requirements:**
All 2.x requirements PLUS:
- Multi-format schema handling
- Runtime expression evaluation
- Advanced trait composition (JSON Merge Patch)
- Protocol binding resolution
- Cross-document operation composition
- Multi-protocol reference handling

## Migration Considerations

### From AsyncAPI 2.x to 3.0

**Breaking Changes:**
1. **Operation Model**: Shift from channel-centric to operation-centric
2. **Schema Formats**: Need to handle multi-format schemas
3. **Runtime Expressions**: New expression syntax and evaluation
4. **Trait Composition**: Enhanced merge algorithm

**Compatibility Preservation:**
- Basic `$ref` syntax remains the same
- JSON Reference foundation unchanged
- Core resolution rules maintained

**Migration Steps:**
1. Update specification version
2. Restructure channel/operation relationships
3. Implement multi-format schema support
4. Add runtime expression evaluation
5. Enhance trait composition logic

## Performance Implications

### AsyncAPI 2.0-2.6
**Performance Characteristics:**
- Simple reference resolution
- Limited caching requirements
- Straightforward validation

### AsyncAPI 3.0
**Enhanced Performance Requirements:**
- Multi-format schema caching
- Runtime expression compilation
- Trait composition optimization
- Cross-document reference caching
- Protocol-specific binding resolution

## Tooling Impact

### AsyncAPI 2.0-2.6
**Tool Requirements:**
- Single reference implementation supports all 2.x versions
- Stable API across version range
- Simple validation logic

### AsyncAPI 3.0
**Enhanced Tool Requirements:**
- Multi-format schema parsers
- Runtime expression engines
- Advanced trait processors
- Protocol binding handlers
- Cross-document composition managers

## Conclusion

AsyncAPI 3.0 represents a significant evolution in reference handling capabilities:

**Key Advancements:**
1. **Multi-format schema support** enables broader ecosystem integration
2. **Runtime expressions** provide dynamic message processing capabilities  
3. **Enhanced trait system** offers sophisticated composition mechanisms
4. **Operation-centric model** improves reusability and organization
5. **Expanded component types** support richer API descriptions

**Implementation Impact:**
- Increased complexity but greater flexibility
- Backward compatibility for basic reference patterns
- Enhanced tooling requirements for full feature support
- Performance considerations for advanced features

The evolution from AsyncAPI 2.x to 3.0 maintains the core JSON Reference foundation while significantly expanding capabilities for modern message-driven architectures.
