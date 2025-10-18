# OpenAPI Context Implementation Plan

## Overview

This branch implements OpenAPI-specific context-aware reference resolution, building on the core context system from the `become_context_aware` branch.

## OpenAPI Reference Handling Requirements

### Version Support Matrix

| Feature | OpenAPI 2.0 | OpenAPI 3.0 | OpenAPI 3.1 | OpenAPI 3.2 |
|---------|-------------|-------------|-------------|-------------|
| **JSON Schema Version** | Draft 4 subset | Draft Wright-00 | Draft 2020-12 | Draft 2020-12 |
| **Reference Object Extensions** | None | None | summary, description | summary, description |
| **Base URI Control** | Document location only | Server Objects | $id support | $self field |
| **Schema Identifiers** | None | None | $id, $anchor | $id, $anchor |
| **Dynamic References** | None | None | $dynamicRef/$dynamicAnchor | $dynamicRef/$dynamicAnchor |
| **Components Structure** | Separate sections | Unified components | Unified components | Unified components |

### Key Evolution Points

1. **Reference Object Evolution**
   - 2.0/3.0: Only `$ref` field, no extensions
   - 3.1/3.2: Support for `summary` and `description` fields

2. **Base URI Resolution Evolution**
   - 2.0: Document location only
   - 3.0: Server Object URLs
   - 3.1: JSON Schema `$id` support
   - 3.2: `$self` field with RFC3986 Section 5.1 priority

3. **Components Structure Evolution**
   - 2.0: Separate top-level sections (`definitions`, `parameters`, etc.)
   - 3.0+: Unified `components` object

## Implementation Tasks

### Phase 1: Core OpenAPI Support

1. **Version Detection & Context Creation**
   - [ ] Implement OpenAPI 2.0 (Swagger) detection via `swagger: "2.0"`
   - [ ] Implement OpenAPI 3.x detection via `openapi` field
   - [ ] Map OpenAPI versions to JSON Schema versions
   - [ ] Handle component structure differences (separate vs unified)

2. **Reference Resolution Rules**
   - [ ] OpenAPI 2.0: `#/definitions/*`, `#/parameters/*`, etc.
   - [ ] OpenAPI 3.0+: `#/components/schemas/*`, `#/components/parameters/*`, etc.
   - [ ] Validate reference paths per version
   - [ ] Handle cross-version migration patterns

3. **Base URI Resolution Strategies**
   - [ ] Document-based resolution (2.0)
   - [ ] Server Object resolution (3.0)
   - [ ] JSON Schema `$id` support (3.1)
   - [ ] `$self` field priority resolution (3.2)

### Phase 2: Advanced Features

1. **Enhanced Reference Objects (3.1+)**
   - [ ] Support `summary` and `description` fields
   - [ ] Validate that only allowed extensions are used
   - [ ] Handle metadata override behavior

2. **JSON Schema Integration**
   - [ ] Map OpenAPI versions to appropriate JSON Schema drafts
   - [ ] Handle OpenAPI-specific keywords (`nullable`, `discriminator`)
   - [ ] Support full JSON Schema 2020-12 features in 3.1+
   - [ ] Handle `additionalProperties` default behavior differences

3. **Advanced Schema Features (3.1+)**
   - [ ] `$id` and `$anchor` support in schemas
   - [ ] `$dynamicRef`/`$dynamicAnchor` for recursive schemas
   - [ ] `if`/`then`/`else` conditional schemas
   - [ ] Custom schema dialects via `$schema`

### Phase 3: Integration & Optimization

1. **Base URI Resolution (3.2)**
   - [ ] Implement RFC3986 Section 5.1 priority order:
     1. Content-based (`$self` field)
     2. Encapsulating entity (container format URI)
     3. Retrieval URI (document source location)
     4. Application default (implementation fallback)

2. **Migration Support**
   - [ ] 2.0 → 3.0 reference path migration
   - [ ] Component structure migration
   - [ ] Schema feature migration guidance

3. **Error Handling & Validation**
   - [ ] Version-specific validation rules
   - [ ] Component path validation
   - [ ] Base URI validation
   - [ ] Reference Object extension validation

## Test Coverage

### Version Detection Tests
- [ ] OpenAPI 2.0 (Swagger) detection
- [ ] OpenAPI 3.0, 3.1, 3.2 detection
- [ ] Version-specific feature detection
- [ ] Mixed document scenarios

### Reference Resolution Tests
- [ ] Component reference patterns per version
- [ ] External reference resolution
- [ ] Base URI resolution strategies
- [ ] Cross-version reference handling

### Advanced Feature Tests
- [ ] Enhanced Reference Objects (3.1+)
- [ ] JSON Schema integration per version
- [ ] `$self` field resolution (3.2)
- [ ] Dynamic references (3.1+)

### Migration Tests
- [ ] 2.0 → 3.0 reference path migration
- [ ] Component structure changes
- [ ] Schema feature compatibility

## Research Integration

Based on `resources/research/openapi_reference_comparison.md`:

### Critical Implementation Points

1. **Component Structure Migration**
   ```yaml
   # OpenAPI 2.0
   definitions:
     Pet: {...}
   parameters:
     limit: {...}
   
   # OpenAPI 3.0+
   components:
     schemas:
       Pet: {...}
     parameters:
       limit: {...}
   ```

2. **Base URI Resolution Priority (3.2)**
   ```yaml
   openapi: 3.2.0
   $self: https://api.example.com/openapi  # Highest precedence
   servers:
     - url: https://api.example.com/v1     # Fallback
   ```

3. **Enhanced Reference Objects (3.1+)**
   ```yaml
   $ref: '#/components/schemas/Pet'
   summary: Pet model reference
   description: Reference to the Pet schema with validation rules
   ```

4. **JSON Schema Version Mapping**
   - 2.0: JSON Schema Draft 4 subset
   - 3.0: JSON Schema Draft Wright-00 (similar to Draft 5)
   - 3.1/3.2: JSON Schema Draft 2020-12

## File Structure

```
test/specs/openapi/
├── openapi_tests/
│   ├── cross-version-migration/        # Version migration tests
│   ├── detect-openapi-*/              # Version detection tests
│   ├── openapi-2.0-*/                 # OpenAPI 2.0 specific tests
│   ├── openapi-3.0-*/                 # OpenAPI 3.0 specific tests
│   ├── openapi-3.1-*/                 # OpenAPI 3.1 specific tests
│   ├── openapi-3.2-*/                 # OpenAPI 3.2 specific tests
│   ├── security-schemes-versions/      # Security scheme evolution
│   └── version-detection/              # Cross-version detection
└── README.md                          # Test documentation

resources/research/
├── openapi_2_0.md                     # OpenAPI 2.0 research
├── openapi_3_0.md                     # OpenAPI 3.0 research
├── openapi_3_1.md                     # OpenAPI 3.1 research
├── openapi_3_2.md                     # OpenAPI 3.2 research
└── openapi_reference_comparison.md     # Comprehensive comparison
```

## Integration with Core System

### Context Detection Integration
```typescript
export function detectOpenApiContext(
  document: any,
  path: string[] = []
): OpenApiContext | null {
  // OpenAPI 3.x detection
  if (document.openapi && typeof document.openapi === 'string') {
    const version = parseOpenApiVersion(document.openapi);
    if (version) {
      return createOpenApiContext(version, path, document);
    }
  }
  
  // Swagger 2.0 detection
  if (document.swagger === '2.0') {
    return createOpenApiContext(OpenApiVersion.V2_0, path, document);
  }
  
  return null;
}
```

### Reference Capabilities
```typescript
export function getOpenApiCapabilities(
  context: OpenApiContext
): ReferenceCapabilities {
  let baseUriStrategy: ReferenceCapabilities['baseUriStrategy'] = 'document';
  
  switch (context.version) {
    case OpenApiVersion.V2_0:
      baseUriStrategy = 'document';
      break;
    case OpenApiVersion.V3_0:
      baseUriStrategy = 'server';
      break;
    case OpenApiVersion.V3_1:
      baseUriStrategy = 'id-based';
      break;
    case OpenApiVersion.V3_2:
      baseUriStrategy = 'self-field';
      break;
  }
  
  return {
    supportsExternalRefs: true,
    supportsFragments: true,
    supportsAnchors: context.version === OpenApiVersion.V3_1 || context.version === OpenApiVersion.V3_2,
    supportsDynamicRefs: context.version === OpenApiVersion.V3_1 || context.version === OpenApiVersion.V3_2,
    baseUriStrategy,
    validationRules: {
      requireUri: true,
      allowFragmentsInId: false,
      processAdjacentKeywords: context.supportsRefExtensions
    }
  };
}
```

### Base URI Resolution (3.2)
```typescript
export function resolveBaseUri(
  document: any,
  context: OpenApiContext
): string | undefined {
  if (context.version === OpenApiVersion.V3_2) {
    // RFC3986 Section 5.1 priority order
    
    // 1. Content-based: $self field
    if (document.$self) {
      return document.$self;
    }
    
    // 2. Encapsulating entity: Container format URI
    // (This would be provided by the parser context)
    
    // 3. Retrieval URI: Document source location
    // (This would be the document's actual URL)
    
    // 4. Application default: Implementation fallback
    return undefined;
  }
  
  // Other versions use simpler strategies
  if (context.version === OpenApiVersion.V3_0 && document.servers?.[0]?.url) {
    return document.servers[0].url;
  }
  
  return undefined;
}
```

### Component Path Validation
```typescript
export function validateComponentPath(
  ref: string,
  context: OpenApiContext
): boolean {
  if (context.version === OpenApiVersion.V2_0) {
    const validPrefixes = [
      '#/definitions/',
      '#/parameters/',
      '#/responses/',
      '#/securityDefinitions/'
    ];
    
    if (ref.startsWith('#/')) {
      return validPrefixes.some(prefix => ref.startsWith(prefix));
    }
  } else {
    // OpenAPI 3.0+ uses unified components structure
    if (ref.startsWith('#/') && !ref.startsWith('#/components/')) {
      // Allow root-level references and external references
      return !ref.startsWith('#/definitions/');
    }
  }
  
  return true;
}
```

## Success Criteria

1. **Functionality**
   - [ ] All OpenAPI versions correctly detected and handled
   - [ ] Version-specific reference resolution working
   - [ ] Base URI resolution strategies implemented
   - [ ] Enhanced Reference Objects supported (3.1+)

2. **Test Coverage**
   - [ ] >95% test coverage for OpenAPI-specific features
   - [ ] All test cases from `test/specs/openapi/` passing
   - [ ] Cross-version migration scenarios covered

3. **Performance**
   - [ ] No significant performance regression
   - [ ] Efficient component path resolution
   - [ ] Optimized base URI resolution

4. **Integration**
   - [ ] Seamless integration with core context system
   - [ ] JSON Schema integration working correctly
   - [ ] Compatible with existing API

## Migration Considerations

### 2.0 → 3.0 Migration
```typescript
export function migrateReferencePaths(ref: string): string {
  const migrations = {
    '#/definitions/': '#/components/schemas/',
    '#/parameters/': '#/components/parameters/',
    '#/responses/': '#/components/responses/',
    '#/securityDefinitions/': '#/components/securitySchemes/'
  };
  
  for (const [oldPath, newPath] of Object.entries(migrations)) {
    if (ref.startsWith(oldPath)) {
      return ref.replace(oldPath, newPath);
    }
  }
  
  return ref;
}
```

### Schema Feature Migration
```typescript
export function getSchemaCapabilities(context: OpenApiContext): {
  supportsOneOf: boolean;
  supportsAnyOf: boolean;
  supportsNot: boolean;
  supportsConditionals: boolean;
  defaultAdditionalProperties: boolean;
} {
  switch (context.version) {
    case OpenApiVersion.V2_0:
      return {
        supportsOneOf: false,
        supportsAnyOf: false,
        supportsNot: false,
        supportsConditionals: false,
        defaultAdditionalProperties: false
      };
    
    case OpenApiVersion.V3_0:
      return {
        supportsOneOf: true,
        supportsAnyOf: true,
        supportsNot: true,
        supportsConditionals: false,
        defaultAdditionalProperties: true
      };
    
    case OpenApiVersion.V3_1:
    case OpenApiVersion.V3_2:
      return {
        supportsOneOf: true,
        supportsAnyOf: true,
        supportsNot: true,
        supportsConditionals: true, // if/then/else
        defaultAdditionalProperties: true
      };
  }
}
```

## Next Steps

1. Merge core context system from `become_context_aware` branch
2. Implement OpenAPI-specific detection and capabilities
3. Add version-specific reference resolution
4. Implement base URI resolution strategies
5. Add Enhanced Reference Object support (3.1+)
6. Add comprehensive test coverage
7. Performance testing and optimization
8. Migration utilities and documentation
