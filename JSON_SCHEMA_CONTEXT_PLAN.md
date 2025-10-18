# JSON Schema Context Implementation Plan

## Overview

This branch implements JSON Schema-specific context-aware reference resolution, building on the core context system from the `become_context_aware` branch.

## JSON Schema Reference Handling Requirements

### Version Timeline & Key Features

| Version | Date | Key Reference Innovation | Implementation Priority |
|---------|------|-------------------------|------------------------|
| **Draft 04** | 2013 | Legacy `id` keyword | High (legacy support) |
| **Draft 05** | 2016 | Refinements to Draft 04 | Medium (limited adoption) |
| **Draft 06** | 2017 | Introduction of `$id` keyword | High (breaking change) |
| **Draft 07** | 2018 | Stable `$ref` model | High (widely adopted) |
| **Draft 2019-09** | 2019 | Recursive references (`$recursiveRef`) | Medium (advanced features) |
| **Draft 2020-12** | 2020 | Dynamic references (`$dynamicRef`) | High (current standard) |

### Critical Breaking Changes

1. **Draft 06: `$id` vs `id` Transition**
   - Most critical breaking change in JSON Schema history
   - Must support both keywords for backward compatibility
   - Fragment handling restrictions in later drafts

2. **Draft 2019-09: Adjacent Keywords**
   - Major behavior change: keywords alongside `$ref` are now processed
   - Previous drafts ignored adjacent keywords (exclusivity model)
   - New annotation/assertion model

3. **Draft 2019-09: `$defs` vs `definitions`**
   - `definitions` → `$defs` keyword change
   - Reference path changes: `#/definitions/*` → `#/$defs/*`

## Implementation Tasks

### Phase 1: Core JSON Schema Support

1. **Version Detection & Context Creation**
   - [ ] Implement `$schema` URI parsing for explicit version detection
   - [ ] Heuristic detection based on JSON Schema keywords
   - [ ] Handle missing `$schema` (default to Draft 07)
   - [ ] Support all major draft versions (04, 05, 06, 07, 2019-09, 2020-12)

2. **Backward Compatibility Strategy**
   - [ ] Support both `id` and `$id` keywords
   - [ ] Support both `definitions` and `$defs` keywords
   - [ ] Handle fragment restrictions in `$id` (2019-09+)
   - [ ] Graceful degradation for unknown features

3. **Reference Resolution Rules**
   - [ ] Draft 04-07: Ignore adjacent keywords (exclusivity model)
   - [ ] Draft 2019-09+: Process adjacent keywords (annotation/assertion model)
   - [ ] Boolean schema support (Draft 06+)
   - [ ] Fragment handling per version

### Phase 2: Advanced Features

1. **Anchor Support (2019-09+)**
   - [ ] `$anchor` keyword support for location-independent identifiers
   - [ ] NCName format validation
   - [ ] Anchor resolution within documents
   - [ ] `$dynamicAnchor` support (2020-12)

2. **Dynamic References (2019-09+)**
   - [ ] `$recursiveRef`/`$recursiveAnchor` (2019-09)
   - [ ] `$dynamicRef`/`$dynamicAnchor` (2020-12)
   - [ ] Runtime resolution with dynamic scope
   - [ ] Recursive schema handling

3. **Advanced Schema Features**
   - [ ] Compound documents (2020-12)
   - [ ] Vocabulary system support
   - [ ] Custom schema dialects
   - [ ] Enhanced fragment handling

### Phase 3: Integration & Optimization

1. **Nested Context Support**
   - [ ] JSON Schema within OpenAPI/AsyncAPI
   - [ ] Multiple JSON Schema versions in same document
   - [ ] Context transitions during traversal
   - [ ] Version-specific validation

2. **Performance Optimization**
   - [ ] Context caching by schema URI
   - [ ] Efficient anchor resolution
   - [ ] Dynamic reference scope optimization
   - [ ] Memory management for recursive schemas

3. **Error Handling & Validation**
   - [ ] Version-specific error messages
   - [ ] Invalid anchor format detection
   - [ ] Circular reference detection
   - [ ] Fragment validation per version

## Test Coverage

### Version Detection Tests
- [ ] Explicit `$schema` detection for all drafts
- [ ] Heuristic detection based on keywords
- [ ] Mixed version document handling
- [ ] Default version assignment

### Reference Resolution Tests
- [ ] Basic `$ref` resolution per version
- [ ] `id` vs `$id` keyword handling
- [ ] `definitions` vs `$defs` path resolution
- [ ] Adjacent keywords behavior (exclusivity vs annotation)

### Advanced Feature Tests
- [ ] Anchor resolution (`$anchor`, `$dynamicAnchor`)
- [ ] Dynamic references (`$recursiveRef`, `$dynamicRef`)
- [ ] Boolean schema handling
- [ ] Compound document support

### Compatibility Tests
- [ ] Cross-version reference resolution
- [ ] Migration scenarios (Draft 04 → 07 → 2020-12)
- [ ] Backward compatibility validation
- [ ] Feature degradation testing

## Research Integration

Based on `resources/research/json_schema_reference_comparison.md`:

### Critical Implementation Points

1. **Multi-Version Support Strategy**
   ```typescript
   class JsonSchemaResolver {
     resolveReference(schema: Schema, ref: string, context: Context) {
       const version = detectVersion(schema);
       
       switch (version) {
         case 'draft-04':
         case 'draft-05':
           return this.resolveLegacy(ref, context);
         case 'draft-06':
         case 'draft-07':
           return this.resolveModern(ref, context);
         case 'draft/2019-09':
           return this.resolveRecursive(ref, context);
         case 'draft/2020-12':
           return this.resolveDynamic(ref, context);
       }
     }
   }
   ```

2. **Adjacent Keywords Handling**
   ```typescript
   // Draft 04-07: Ignore adjacent keywords
   if (schema.$ref && draftVersion <= 7) {
     return resolveReference(schema.$ref);
   }
   
   // Draft 2019-09+: Process adjacent keywords
   if (schema.$ref && draftVersion >= 2019) {
     const refResult = resolveReference(schema.$ref);
     const localResult = processLocalKeywords(schema);
     return combineResults(refResult, localResult);
   }
   ```

3. **Dynamic vs Static Resolution**
   ```typescript
   // Static resolution (Drafts 04-07)
   function resolveStatic(ref: string, baseUri: string) {
     return resolveUriReference(ref, baseUri);
   }
   
   // Dynamic resolution (2019-09+)
   function resolveDynamic(ref: string, baseUri: string, dynamicScope: Schema[]) {
     if (isDynamicReference(ref)) {
       return resolveDynamicReference(ref, dynamicScope);
     }
     return resolveUriReference(ref, baseUri);
   }
   ```

4. **Feature Detection**
   ```typescript
   const features = {
     hasModernId: schema.$id !== undefined,
     hasLegacyId: schema.id !== undefined,
     supportsBooleanSchemas: version >= 6,
     supportsAdjacentKeywords: version >= 2019,
     supportsDynamicRefs: version >= 2020
   };
   ```

## File Structure

```
test/specs/jsonschema/
├── detect-json-schema-draft-*/       # Version detection tests
├── draft-04-*/                       # Draft 04 specific tests
├── draft-2019-09-*/                  # Draft 2019-09 specific tests
├── draft-2020-12-*/                  # Draft 2020-12 specific tests
├── draft-circular/                   # Circular reference tests
└── [various feature tests]/          # Specific feature testing

resources/research/
├── json_schema_draft_05.md           # Draft 05 research
├── json_schema_draft_06.md           # Draft 06 research
├── json_schema_draft_07.md           # Draft 07 research
├── json_schema_draft_2019_09.md      # Draft 2019-09 research
├── json_schema_draft_2020-12.md      # Draft 2020-12 research
└── json_schema_reference_comparison.md # Comprehensive comparison
```

## Integration with Core System

### Context Detection Integration
```typescript
export function detectJsonSchemaContext(
  document: any,
  path: string[] = []
): JsonSchemaContext | null {
  // Explicit $schema detection
  if (document.$schema && typeof document.$schema === 'string') {
    const draft = parseJsonSchemaDraft(document.$schema);
    if (draft) {
      return createJsonSchemaContext(draft, path, document);
    }
  }
  
  // Heuristic detection
  if (hasJsonSchemaKeywords(document)) {
    return createJsonSchemaContext(JsonSchemaDraft.DRAFT_07, path, document);
  }
  
  return null;
}
```

### Reference Capabilities
```typescript
export function getJsonSchemaCapabilities(
  context: JsonSchemaContext
): ReferenceCapabilities {
  const isDraft2019Plus = [
    JsonSchemaDraft.DRAFT_2019_09,
    JsonSchemaDraft.DRAFT_2020_12
  ].includes(context.version);
  
  const isDraft2020Plus = context.version === JsonSchemaDraft.DRAFT_2020_12;
  
  return {
    supportsExternalRefs: true,
    supportsFragments: true,
    supportsAnchors: isDraft2019Plus,
    supportsDynamicRefs: isDraft2020Plus,
    baseUriStrategy: 'id-based',
    validationRules: {
      requireUri: false,
      allowFragmentsInId: context.version === JsonSchemaDraft.DRAFT_04 || 
                          context.version === JsonSchemaDraft.DRAFT_05,
      processAdjacentKeywords: context.supportsAdjacentKeywords
    }
  };
}
```

### Dynamic Reference Resolution
```typescript
export function resolveDynamicReference(
  ref: string,
  baseUri: string,
  dynamicScope: JsonSchemaContext[],
  context: JsonSchemaContext
): any {
  if (!context.supportsDynamicRefs) {
    throw new Error(`Dynamic references not supported in ${context.version}`);
  }
  
  if (ref.startsWith('#') && !ref.startsWith('#/')) {
    // This is an anchor reference
    return resolveAnchorInDynamicScope(ref.slice(1), dynamicScope);
  }
  
  // Handle $dynamicRef resolution
  return resolveDynamicRefInScope(ref, dynamicScope);
}
```

### Anchor Resolution
```typescript
export function resolveAnchor(
  anchor: string,
  document: any,
  context: JsonSchemaContext
): any {
  if (!context.supportsAnchors) {
    throw new Error(`Anchors not supported in ${context.version}`);
  }
  
  // Validate NCName format (2019-09+)
  if (!isValidNCName(anchor)) {
    throw new Error(`Invalid anchor format: ${anchor}`);
  }
  
  return findSchemaByAnchor(anchor, document);
}
```

## Migration Paths

### From Draft 07 to 2019-09
1. **Add support for `$defs`** (while maintaining `definitions`)
2. **Implement adjacent keyword processing**
3. **Add `$anchor` support**
4. **Implement recursive reference mechanism**
5. **Add vocabulary system support**

### From 2019-09 to 2020-12
1. **Replace recursive references** with dynamic references
2. **Update anchor format validation** (NCName compliance)
3. **Add compound document support**
4. **Enhance fragment handling**

### Universal Compatibility Approach
```typescript
export class UniversalJsonSchemaResolver {
  private resolvers = new Map<JsonSchemaDraft, JsonSchemaResolver>();
  
  constructor() {
    this.resolvers.set(JsonSchemaDraft.DRAFT_04, new Draft04Resolver());
    this.resolvers.set(JsonSchemaDraft.DRAFT_05, new Draft05Resolver());
    this.resolvers.set(JsonSchemaDraft.DRAFT_06, new Draft06Resolver());
    this.resolvers.set(JsonSchemaDraft.DRAFT_07, new Draft07Resolver());
    this.resolvers.set(JsonSchemaDraft.DRAFT_2019_09, new Draft2019Resolver());
    this.resolvers.set(JsonSchemaDraft.DRAFT_2020_12, new Draft2020Resolver());
  }
  
  resolve(schema: any, ref: string, context: JsonSchemaContext): any {
    const resolver = this.resolvers.get(context.version);
    if (!resolver) {
      throw new Error(`Unsupported JSON Schema version: ${context.version}`);
    }
    return resolver.resolve(schema, ref, context);
  }
}
```

## Performance Considerations

### Optimization Strategies

1. **Context Caching**
   ```typescript
   class ContextCache {
     private cache = new Map<string, JsonSchemaContext>();
     
     get(schemaUri: string, path: string[]): JsonSchemaContext | undefined {
       const key = `${schemaUri}#${path.join('/')}`;
       return this.cache.get(key);
     }
     
     set(schemaUri: string, path: string[], context: JsonSchemaContext): void {
       const key = `${schemaUri}#${path.join('/')}`;
       this.cache.set(key, context);
     }
   }
   ```

2. **Lazy Feature Detection**
   ```typescript
   class LazyJsonSchemaContext implements JsonSchemaContext {
     private _features?: JsonSchemaFeatures;
     
     get supportsDynamicRefs(): boolean {
       if (!this._features) {
         this._features = detectFeatures(this.version);
       }
       return this._features.supportsDynamicRefs;
     }
   }
   ```

3. **Efficient Anchor Lookup**
   ```typescript
   class AnchorIndex {
     private anchors = new Map<string, any>();
     
     buildIndex(schema: any): void {
       this.walkSchema(schema, (subSchema, path) => {
         if (subSchema.$anchor) {
           this.anchors.set(subSchema.$anchor, { schema: subSchema, path });
         }
       });
     }
     
     resolve(anchor: string): any {
       return this.anchors.get(anchor)?.schema;
     }
   }
   ```

## Success Criteria

1. **Functionality**
   - [ ] All JSON Schema drafts correctly detected and handled
   - [ ] Backward compatibility maintained across versions
   - [ ] Advanced features (anchors, dynamic refs) working
   - [ ] Proper adjacent keyword handling per version

2. **Test Coverage**
   - [ ] >95% test coverage for JSON Schema-specific features
   - [ ] All test cases from `test/specs/jsonschema/` passing
   - [ ] Cross-version compatibility scenarios covered
   - [ ] Edge cases and error conditions tested

3. **Performance**
   - [ ] No significant performance regression
   - [ ] Efficient context detection and caching
   - [ ] Optimized dynamic reference resolution
   - [ ] Memory-efficient recursive schema handling

4. **Integration**
   - [ ] Seamless integration with core context system
   - [ ] Proper nested context handling (JSON Schema in OpenAPI/AsyncAPI)
   - [ ] Compatible with existing API and behavior

## Testing Strategy

### Version-Specific Test Suites
1. **Draft 04-05**: Legacy `id` keyword, simple references
2. **Draft 06-07**: `$id` keyword, boolean schemas
3. **Draft 2019-09**: Recursive references, `$anchor`
4. **Draft 2020-12**: Dynamic references, compound documents

### Cross-Version Compatibility Tests
- Schema migration scenarios
- Mixed-version schema compositions
- Backward compatibility validation
- Feature degradation testing

### Performance Benchmarks
- Context detection performance
- Reference resolution speed
- Memory usage for large schemas
- Dynamic reference resolution overhead

## Next Steps

1. Merge core context system from `become_context_aware` branch
2. Implement JSON Schema-specific detection and capabilities
3. Add version-specific reference resolution logic
4. Implement advanced features (anchors, dynamic references)
5. Add comprehensive test coverage for all drafts
6. Performance testing and optimization
7. Migration utilities and documentation
8. Integration testing with OpenAPI/AsyncAPI contexts
