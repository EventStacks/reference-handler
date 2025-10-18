# AsyncAPI Context Implementation Plan

## Overview

This branch implements AsyncAPI-specific context-aware reference resolution, building on the core context system from the `become_context_aware` branch.

## AsyncAPI Reference Handling Requirements

### Version Support

#### AsyncAPI 2.0-2.6
- **Foundation**: JSON Reference specification (draft-pbryan-zyp-json-ref-03)
- **Stability**: Reference handling unchanged across all 2.x versions
- **Scope**: Limited to schema references, JSON/YAML formats only
- **Components**: Basic component structure

#### AsyncAPI 3.0
- **Enhanced References**: Expanded scope for messages, channels, operations
- **Multi-Format Schemas**: Support for JSON Schema, Apache Avro, etc.
- **Runtime Expressions**: Dynamic message property references
- **Operation-Centric**: Operations as first-class reusable components

### Key Differences from JSON Schema/OpenAPI

1. **Reference Scope Evolution**
   - 2.x: Primarily schema references
   - 3.0: Messages, channels, operations, servers, security schemes, etc.

2. **Multi-Format Schema Support (3.0)**
   - Default: `application/vnd.aai.asyncapi+json;version=asyncapi`
   - JSON Schema: `application/schema+json;version=draft-07`
   - Apache Avro: `application/vnd.apache.avro+json;version=1.9.0`

3. **Runtime Expressions (3.0)**
   ```
   expression = ( "$message" "." source )
   source = ( header-reference | payload-reference )
   header-reference = "header" ["#" fragment]
   payload-reference = "payload" ["#" fragment]
   ```

4. **Enhanced Trait System (3.0)**
   - JSON Merge Patch algorithm
   - Definition order matters
   - Target object properties take precedence

## Implementation Tasks

### Phase 1: Core AsyncAPI Support

1. **AsyncAPI Context Detection**
   - [ ] Implement version detection (2.0-2.6, 3.0)
   - [ ] Handle `asyncapi` field parsing
   - [ ] Detect AsyncAPI within mixed documents

2. **Reference Resolution Rules**
   - [ ] Implement AsyncAPI 2.x reference patterns
   - [ ] Add AsyncAPI 3.0 expanded component support
   - [ ] Handle multi-format schema references

3. **Component Structure Support**
   - [ ] AsyncAPI 2.x components
   - [ ] AsyncAPI 3.0 extended components (servers, channels, operations, etc.)
   - [ ] Validate component reference paths

### Phase 2: Advanced Features

1. **Multi-Format Schema Handling**
   - [ ] Detect schema format from `schemaFormat` field
   - [ ] Route to appropriate parser (JSON Schema, Avro, etc.)
   - [ ] Handle format-specific reference resolution

2. **Runtime Expressions**
   - [ ] Parse runtime expression syntax
   - [ ] Validate expression references
   - [ ] Handle dynamic message property resolution

3. **Enhanced Trait System**
   - [ ] Implement JSON Merge Patch algorithm
   - [ ] Handle trait application order
   - [ ] Preserve target object property precedence

### Phase 3: Integration & Optimization

1. **Nested Context Support**
   - [ ] Handle JSON Schema within AsyncAPI messages
   - [ ] Support OpenAPI schemas in AsyncAPI 3.0 multi-format
   - [ ] Context transitions during traversal

2. **Error Handling**
   - [ ] AsyncAPI-specific error messages
   - [ ] Version-specific validation errors
   - [ ] Runtime expression validation errors

3. **Performance Optimization**
   - [ ] Cache multi-format schema parsers
   - [ ] Optimize trait composition
   - [ ] Efficient component resolution

## Test Coverage

### Specification Detection Tests
- [ ] AsyncAPI 2.0-2.6 version detection
- [ ] AsyncAPI 3.0 detection
- [ ] Mixed document detection (AsyncAPI with embedded schemas)

### Reference Resolution Tests
- [ ] Basic component references (2.x and 3.0)
- [ ] External schema references
- [ ] Multi-format schema references (3.0)
- [ ] Cross-document references

### Advanced Feature Tests
- [ ] Runtime expression parsing and validation
- [ ] Trait composition with merge patch algorithm
- [ ] Nested context transitions (JSON Schema in AsyncAPI)

### Error Handling Tests
- [ ] Invalid AsyncAPI version handling
- [ ] Malformed runtime expressions
- [ ] Invalid component references
- [ ] Multi-format schema errors

## Research Integration

Based on `resources/research/asyncapi_reference_comparison.md`:

### Key Implementation Points

1. **JSON Reference Foundation**
   - Use JSON Reference spec rules (NOT JSON Schema rules)
   - Maintain compatibility across 2.x versions

2. **Multi-Format Schema Support (3.0)**
   ```yaml
   payload:
     schemaFormat: 'application/schema+json;version=draft-07'
     schema:
       type: object
       properties:
         userId:
           type: string
   ```

3. **Runtime Expression Examples**
   ```yaml
   # Message Header
   correlationId: $message.header#/MQMD/CorrelId
   
   # Message Payload
   messageId: $message.payload#/messageId
   
   # Nested Payload
   userId: $message.payload#/user/id
   ```

4. **Operation-Centric Model (3.0)**
   ```yaml
   operations:
     onUserSignedUp:
       action: receive
       channel:
         $ref: '#/channels/userSignedUp'
       messages:
         - $ref: '#/components/messages/UserSignedUp'
   ```

## File Structure

```
test/specs/asyncapi/
├── asyncapi-3.0-operations/          # Operation-centric model tests
├── asyncapi-avro-schema/             # Multi-format schema tests
├── asyncapi-conflicting-schema-info/ # Schema conflict resolution
├── asyncapi-external-schema-refs/    # External reference tests
├── asyncapi-mixed-nested-refs/       # Nested context tests
├── asyncapi-multi-format-schema/     # Multi-format support
├── asyncapi-with-json-schema-*/      # JSON Schema integration
├── asyncapi-with-openapi-schema/     # OpenAPI schema integration
└── detect-asyncapi-3.0/             # Version detection tests

resources/research/
├── asyncapi_2_0-2_6.md              # AsyncAPI 2.x research
├── asyncapi_3_0.md                  # AsyncAPI 3.0 research
└── asyncapi_reference_comparison.md  # Comprehensive comparison
```

## Integration with Core System

### Context Detection Integration
```typescript
// Extend detectSpecification for AsyncAPI
export function detectAsyncApiContext(
  document: any,
  path: string[] = []
): AsyncApiContext | null {
  // Implementation based on asyncapi field detection
}
```

### Reference Capabilities
```typescript
// AsyncAPI-specific capabilities
export function getAsyncApiCapabilities(
  context: AsyncApiContext
): ReferenceCapabilities {
  return {
    supportsExternalRefs: true,
    supportsFragments: true,
    supportsAnchors: false, // AsyncAPI doesn't have JSON Schema anchors
    supportsDynamicRefs: false,
    baseUriStrategy: 'document',
    validationRules: {
      requireUri: context.version === AsyncApiVersion.V3_0,
      allowFragmentsInId: false,
      processAdjacentKeywords: false
    }
  };
}
```

### Multi-Format Schema Handling
```typescript
// Handle different schema formats in AsyncAPI 3.0
export function resolveMultiFormatSchema(
  schemaObject: any,
  context: AsyncApiContext
): any {
  const format = schemaObject.schemaFormat || 'application/vnd.aai.asyncapi+json;version=asyncapi';
  
  switch (format) {
    case 'application/schema+json;version=draft-07':
      return resolveJsonSchema(schemaObject.schema, JsonSchemaDraft.DRAFT_07);
    case 'application/vnd.apache.avro+json;version=1.9.0':
      return resolveAvroSchema(schemaObject.schema);
    default:
      return resolveAsyncApiSchema(schemaObject.schema, context);
  }
}
```

## Success Criteria

1. **Functionality**
   - [ ] All AsyncAPI versions correctly detected and handled
   - [ ] Multi-format schema support working
   - [ ] Runtime expressions parsed and validated
   - [ ] Trait composition implemented correctly

2. **Test Coverage**
   - [ ] >95% test coverage for AsyncAPI-specific features
   - [ ] All test cases from `test/specs/asyncapi/` passing
   - [ ] Edge cases and error conditions covered

3. **Performance**
   - [ ] No significant performance regression
   - [ ] Efficient multi-format schema handling
   - [ ] Optimized trait composition

4. **Integration**
   - [ ] Seamless integration with core context system
   - [ ] Proper nested context handling
   - [ ] Compatible with existing API

## Next Steps

1. Merge core context system from `become_context_aware` branch
2. Implement AsyncAPI-specific detection and capabilities
3. Add multi-format schema support
4. Implement runtime expression handling
5. Add comprehensive test coverage
6. Performance testing and optimization
7. Documentation and examples
