# JSON Schema Reference Handling: Version Comparison

## Overview

This document provides a comprehensive comparison of how JSON Schema reference handling has evolved across different versions, highlighting the key differences that matter for implementation in a reference handler library.

## Version Timeline and Key Characteristics

| Version | Date | Key Reference Innovation | Adoption Status |
|---------|------|-------------------------|-----------------|
| **Draft 04** | 2013 | Legacy `id` keyword | Widely used (legacy) |
| **Draft 05** | 2016 | Refinements to Draft 04 | Limited adoption |
| **Draft 06** | 2017 | Introduction of `$id` keyword | Transitional |
| **Draft 07** | 2018 | Stable `$ref` model | Widely adopted |
| **Draft 2019-09** | 2019 | Recursive references (`$recursiveRef`) | Advanced features |
| **Draft 2020-12** | 2020 | Dynamic references (`$dynamicRef`) | Current standard |

## Core Reference Handling Differences

### 1. Schema Identification Keywords

| Version | Keyword | Fragment Support | Notes |
|---------|---------|------------------|-------|
| **Draft 04** | `id` | Yes | Legacy keyword without `$` prefix |
| **Draft 05** | `id` | Yes | Same as Draft 04, minimal changes |
| **Draft 06** | `$id` | Yes | **Major transition** - introduced `$` prefix |
| **Draft 07** | `$id` | Yes | Consistent with Draft 06 |
| **Draft 2019-09** | `$id` | No non-empty fragments | Fragment restrictions introduced |
| **Draft 2020-12** | `$id` | No non-empty fragments | Stricter fragment handling |

#### Migration Impact:
- **Critical**: Draft 06 introduced the `$id` vs `id` breaking change
- Reference handlers must support both for backward compatibility
- Later drafts restrict fragment usage in `$id`

### 2. Reference Keywords

| Version | Primary Reference | Advanced References | Adjacent Keywords |
|---------|------------------|-------------------|------------------|
| **Draft 04** | `$ref` | None | **Ignored** |
| **Draft 05** | `$ref` | None | **Ignored** |
| **Draft 06** | `$ref` | None | **Ignored** |
| **Draft 07** | `$ref` | None | **Ignored** |
| **Draft 2019-09** | `$ref` | `$recursiveRef`/`$recursiveAnchor` | **Allowed** |
| **Draft 2020-12** | `$ref` | `$dynamicRef`/`$dynamicAnchor` | **Allowed** |

#### Critical Behavior Change:
- **Drafts 04-07**: Keywords alongside `$ref` are ignored (exclusivity model)
- **Drafts 2019-09+**: Keywords alongside `$ref` are processed (annotation/assertion model)

### 3. Definitions Location

| Version | Keyword | Pattern | Migration Notes |
|---------|---------|---------|-----------------|
| **Draft 04** | `definitions` | `#/definitions/{name}` | Legacy standard |
| **Draft 05** | `definitions` | `#/definitions/{name}` | Consistent |
| **Draft 06** | `definitions` | `#/definitions/{name}` | Consistent |
| **Draft 07** | `definitions` | `#/definitions/{name}` | Last to use `definitions` |
| **Draft 2019-09** | `$defs` | `#/$defs/{name}` | **Breaking change** |
| **Draft 2020-12** | `$defs` | `#/$defs/{name}` | Consistent with 2019-09 |

### 4. Anchor Support

| Version | Location-Independent Identifiers | Format | Usage |
|---------|--------------------------------|--------|-------|
| **Draft 04** | Via `id` fragments only | Any fragment | Limited |
| **Draft 05** | Via `id` fragments only | Any fragment | Limited |
| **Draft 06** | Via `$id` fragments only | Any fragment | Limited |
| **Draft 07** | Via `$id` fragments only | Any fragment | Limited |
| **Draft 2019-09** | `$anchor` keyword | NCName-like | **New feature** |
| **Draft 2020-12** | `$anchor`, `$dynamicAnchor` | NCName format | Enhanced |

### 5. Advanced Reference Mechanisms

#### Draft 2019-09: Recursive References
```json
{
  "$recursiveAnchor": true,
  "properties": {
    "nested": { "$recursiveRef": "#" }
  }
}
```

#### Draft 2020-12: Dynamic References
```json
{
  "$dynamicAnchor": "meta",
  "properties": {
    "nested": { "$dynamicRef": "#meta" }
  }
}
```

**Key Difference**: 
- **2019-09**: Recursive references for extending schemas
- **2020-12**: Dynamic references with runtime resolution (more powerful)

## Boolean Schema Support

| Version | Boolean Schemas | Impact on References |
|---------|----------------|---------------------|
| **Draft 04** | ❌ Not supported | N/A |
| **Draft 05** | ❌ Not supported | N/A |
| **Draft 06** | ✅ `true`/`false` | References can resolve to booleans |
| **Draft 07** | ✅ `true`/`false` | References can resolve to booleans |
| **Draft 2019-09** | ✅ `true`/`false` | References can resolve to booleans |
| **Draft 2020-12** | ✅ `true`/`false` | References can resolve to booleans |

## Implementation Complexity Matrix

| Feature | Draft 04 | Draft 05 | Draft 06 | Draft 07 | 2019-09 | 2020-12 |
|---------|----------|----------|----------|----------|---------|---------|
| **Base URI Resolution** | Simple | Simple | Simple | Simple | Complex | Complex |
| **Reference Resolution** | Simple | Simple | Simple | Simple | Advanced | Advanced |
| **Fragment Handling** | Basic | Basic | Basic | Basic | Enhanced | Enhanced |
| **Recursive Schemas** | Manual | Manual | Manual | Manual | Built-in | Built-in |
| **Cross-Document** | Basic | Basic | Basic | Basic | Advanced | Advanced |
| **Vocabulary System** | None | None | None | None | Full | Full |

## Critical Implementation Considerations

### 1. Backward Compatibility Strategy

```typescript
// Reference handler must support both
const idKeywords = ['$id', 'id']; // Check both
const defKeywords = ['$defs', 'definitions']; // Check both
```

### 2. Adjacent Keywords Handling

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

### 3. Dynamic vs Static Resolution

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
class ReferenceHandler {
  // Support all versions simultaneously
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

## Performance Implications

| Version | Resolution Cost | Caching Strategy | Memory Usage |
|---------|----------------|------------------|--------------|
| **Draft 04-07** | Low | Simple URI cache | Low |
| **Draft 2019-09** | Medium | Scope-aware cache | Medium |
| **Draft 2020-12** | Medium-High | Dynamic scope cache | Medium-High |

## Security Considerations

### External Reference Loading
- **All versions**: Validate external URI schemes
- **2019-09+**: Enhanced security with vocabulary validation
- **2020-12**: Compound document security implications

### Schema Hijacking Prevention
- **Draft 04-05**: Basic `id` validation
- **Draft 06+**: Enhanced `$id` validation
- **2019-09+**: Vocabulary-based security model

## Recommended Implementation Strategy

### 1. **Multi-Version Support**
- Implement detection of schema version via `$schema`
- Support all major versions simultaneously
- Provide migration utilities

### 2. **Feature Detection**
```typescript
const features = {
  hasModernId: schema.$id !== undefined,
  hasLegacyId: schema.id !== undefined,
  supportsBooleanSchemas: version >= 6,
  supportsAdjacentKeywords: version >= 2019,
  supportsDynamicRefs: version >= 2020
};
```

### 3. **Graceful Degradation**
- Advanced features (dynamic refs) fall back to static behavior
- Unknown keywords are ignored per specification
- Provide clear error messages for version mismatches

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

## Conclusion

The evolution of JSON Schema reference handling shows a clear progression from simple static references to sophisticated dynamic resolution systems. Key implementation decisions:

1. **Support multiple versions** - The ecosystem uses all versions
2. **Handle the Draft 06 `$id` transition** - Most critical breaking change
3. **Implement adjacent keyword support** - Major behavior change in 2019-09+
4. **Plan for dynamic references** - Future-proofing for advanced use cases

The reference handler should prioritize **Draft 07 compatibility** (widest adoption) while supporting **Draft 2020-12 features** for advanced use cases and providing **legacy support** for Draft 04-05 schemas still in use.
