Original documentation: https://json-schema.org/draft-05/draft-wright-json-schema-00.pdf

## JSON Schema: A Media Type for Describing JSON Documents (Draft 05)

**Author**: Austin Wright (Ed.)  
**Status**: Internet-Draft (draft-wright-json-schema-00)  
**Date**: October 13, 2016  
**Expires**: April 16, 2017

**Media Type**: `application/schema+json` - JSON Schema documents

**Key Characteristics**: Early Wright-era draft, uses legacy "id" keyword, foundation for later standardization.

## 6. The "$schema" Keyword

### 6.1. Purpose

The "$schema" keyword is both used as a JSON Schema version identifier and as the identifier of a resource which is itself a JSON Schema, which describes the set of valid schemas written for this particular version.

### Requirements

| Aspect | Requirement |
|--------|-------------|
| **Value Format** | MUST be a URI (containing a scheme) and this URI MUST be normalized |
| **Schema Validation** | Current schema MUST be valid against the meta-schema identified by this URI |
| **Resource Media Type** | Retrievable resource SHOULD be of media type `application/schema+json` |
| **Placement** | Used to identify schema version and meta-schema |

## 7. Schema References With "$ref"

The "$ref" keyword is used to reference a schema, and provides the ability to validate recursive structures through self-reference.

### $ref Requirements

| Requirement | Description |
|-------------|-------------|
| **Type** | MUST be a string |
| **Format** | MUST be a URI-Reference |
| **Resolution** | Resolved against current base URI |
| **Behavior** | Results are the results of referenced schema |
| **Exclusivity** | Other keywords in the same schema object SHOULD be ignored |

**Critical**: In Draft 05, keywords alongside "$ref" are ignored (consistent with early drafts).

### $ref Examples

#### Internal Reference
```json
{
  "$schema": "http://json-schema.org/draft-05/schema#",
  "id": "https://example.com/person.json",
  "type": "object",
  "properties": {
    "name": { "type": "string" },
    "children": {
      "type": "array",
      "items": { "$ref": "#" }
    }
  }
}
```

#### External Reference
```json
{
  "$schema": "http://json-schema.org/draft-05/schema#",
  "type": "object",
  "properties": {
    "billing_address": { "$ref": "address.json" },
    "shipping_address": { "$ref": "address.json" }
  }
}
```

#### Fragment Reference with Definitions
```json
{
  "$schema": "http://json-schema.org/draft-05/schema#",
  "type": "object",
  "properties": {
    "billing_address": { "$ref": "#/definitions/address" },
    "shipping_address": { "$ref": "#/definitions/address" }
  },
  "definitions": {
    "address": {
      "type": "object",
      "properties": {
        "street": { "type": "string" },
        "city": { "type": "string" }
      }
    }
  }
}
```

## 8. Base URI and Dereferencing

To differentiate between schemas in a vast ecosystem, schemas are identified by URI, and can embed references to other schemas by specifying their URI.

### 8.1. Initial Base URI

**RFC3986 Section 5.1** defines how to determine the default base URI of a document.

The initial base URI of a schema is the URI at which it was found, whether that was a network location, a local filesystem, or any other situation identifiable by a URI of any known scheme.

### 8.2. The "id" Keyword

**Legacy Feature**: Draft 05 uses the "id" keyword (without "$" prefix).

The "id" keyword defines a URI for the schema, and the base URI that other URI references within the schema are resolved against.

#### Key Properties

- **Schema Identifier**: Defines a URI for the schema
- **Base URI Function**: Establishes base URI for other URI references within the schema
- **Subschema Support**: Can appear in subschemas to define their identifier
- **No Prefix**: Uses "id" (not "$id" like later drafts)

#### Value Requirements

| Requirement | Description |
|-------------|-------------|
| **Type** | MUST be a string |
| **Format** | MUST represent a valid URI-reference |
| **Normalization** | SHOULD be normalized |
| **Resolution** | MUST resolve to an absolute-URI |
| **Fragment Handling** | MAY contain a fragment |

#### 8.2.1. Internal References

The "id" keyword can be used to create internal references within a schema document:

```json
{
  "$schema": "http://json-schema.org/draft-05/schema#",
  "id": "https://example.com/root.json",
  "definitions": {
    "A": { "id": "#foo" },
    "B": { "id": "#bar" }
  }
}
```

This creates the following identifiable schemas:
- `https://example.com/root.json#foo`
- `https://example.com/root.json#bar`

#### 8.2.2. External References

The "id" keyword can reference external schemas:

```json
{
  "$schema": "http://json-schema.org/draft-05/schema#",
  "id": "https://example.com/root.json",
  "definitions": {
    "A": { "type": "integer" },
    "B": {
      "id": "other.json",
      "type": "string"
    },
    "C": {
      "id": "urn:uuid:ee564b8a-7a87-4125-8c96-e9f123d6766f",
      "type": "string"
    }
  }
}
```

## Definitions Object (Legacy)

Draft 05 uses the "definitions" keyword (not "$defs") for reusable schema definitions:

```json
{
  "$schema": "http://json-schema.org/draft-05/schema#",
  "id": "https://example.com/person.json",
  "type": "object",
  "properties": {
    "person": { "$ref": "#/definitions/person" }
  },
  "definitions": {
    "person": {
      "type": "object",
      "properties": {
        "name": { "type": "string" },
        "age": { "type": "integer" }
      }
    }
  }
}
```

## Key Implementation Considerations for Reference Handlers

### 1. **Legacy "id" Keyword Support**
- Support legacy "id" keyword (without "$" prefix)
- Handle both "id" and later "$id" for forward compatibility
- Implement proper URI format validation
- Support base URI establishment via "id"

### 2. **Simple Reference Model**
- Support `$ref` keyword with exclusivity behavior
- Handle keyword ignoring alongside `$ref`
- Implement straightforward base URI resolution via "id"
- Support both internal and external references

### 3. **Base URI Resolution**
- Implement RFC 3986 compliant base URI determination
- Support "id" in root schema and subschemas
- Handle absolute URIs and URI-references
- Support fragment-based internal references

### 4. **Legacy "definitions" Support**
- Use "definitions" keyword (not "$defs")
- Support common pattern: `#/definitions/{name}`
- Handle migration to later drafts
- Maintain compatibility with Draft 04 patterns

### 5. **Fragment Resolution**
- Support JSON Pointer fragments (RFC 6901)
- Handle plain name fragments via "id"
- Resolve fragments against appropriate base URI
- Support location-independent identifiers

### 6. **Cross-Document References**
- Support external schema loading
- Handle relative URI resolution against "id" base
- Implement proper caching and loading strategies
- Validate external reference security

### 7. **Schema Loading and Validation**
- Pre-load known schemas and their URIs
- Support both network and local file loading
- Validate schemas against Draft 05 meta-schema
- Handle schema association and mapping

### 8. **Circular Reference Handling**
- Detect infinite recursion in self-referencing schemas
- Implement proper loop detection
- Support recursive data structure validation
- Prevent infinite loops during resolution

### 9. **Error Handling**
- Invalid URI formats in "id" and `$ref`
- Missing reference targets
- Circular reference detection
- Network/file access errors for external references

### 10. **Performance and Security**
- Cache resolved references efficiently
- Optimize JSON Pointer resolution
- Implement security measures for external loading
- Handle untrusted schema sources safely
- Prevent schema hijacking via "id" manipulation

## Critical Differences from Other Versions

| Feature | Draft 05 | Draft 04 | Draft 06 | Draft 07 | Notes |
|---------|----------|----------|----------|----------|-------|
| **ID Keyword** | `id` | `id` | `$id` | `$id` | Legacy keyword without prefix |
| **Boolean Schemas** | Not supported | Not supported | Supported | Supported | Added in Draft 06 |
| **Adjacent Keywords** | Ignored with `$ref` | Ignored with `$ref` | Ignored with `$ref` | Ignored with `$ref` | Consistent behavior |
| **Definitions Location** | `definitions` | `definitions` | `definitions` | `definitions` | Consistent across early drafts |
| **Keyword Prefix** | Mixed (id vs $ref) | Mixed | `$` prefix for core | `$` prefix for core | Inconsistent in early drafts |
| **Meta-Schema URI** | draft-05 | draft-04 | draft-06 | draft-07 | Version-specific |

## Draft 05 Characteristics

1. **Legacy "id"**: Uses "id" keyword without "$" prefix
2. **Simple Model**: Straightforward reference resolution
3. **Early Wright Era**: Foundation for later improvements
4. **Transitional**: Bridge between Zyp and modern eras
5. **Limited Adoption**: Less widely used than Draft 04 or 07

## Migration Considerations

### From Draft 04 to Draft 05

1. **Minimal Changes**: Very similar to Draft 04
2. **Same "id" Keyword**: No keyword changes required
3. **Updated Meta-Schema**: Use Draft 05 meta-schema URI
4. **Refinements**: Minor specification clarifications

### From Draft 05 to Draft 06

1. **Update ID Keyword**: `id` → `$id`
2. **Add Boolean Schema Support**: Handle `true`/`false` schemas
3. **Update Meta-Schema**: Use Draft 06 meta-schema URI
4. **Keyword Prefix**: Prepare for "$" prefix standardization

### From Draft 05 to Draft 07

1. **Update ID Keyword**: `id` → `$id`
2. **Add Boolean Schema Support**: Handle `true`/`false` schemas
3. **Add $comment Support**: Support new comment keyword
4. **Update Meta-Schema**: Use Draft 07 meta-schema URI

## Common Usage Patterns

### Basic Schema with Legacy "id"
```json
{
  "$schema": "http://json-schema.org/draft-05/schema#",
  "id": "https://example.com/person.json",
  "type": "object",
  "properties": {
    "name": { "type": "string" },
    "age": { "type": "integer" }
  }
}
```

### Schema with Internal References
```json
{
  "$schema": "http://json-schema.org/draft-05/schema#",
  "id": "https://example.com/family.json",
  "type": "object",
  "properties": {
    "parents": {
      "type": "array",
      "items": { "$ref": "#/definitions/person" }
    },
    "children": {
      "type": "array", 
      "items": { "$ref": "#/definitions/person" }
    }
  },
  "definitions": {
    "person": {
      "type": "object",
      "properties": {
        "name": { "type": "string" },
        "age": { "type": "integer" }
      }
    }
  }
}
```

### Cross-Document References
```json
{
  "$schema": "http://json-schema.org/draft-05/schema#",
  "id": "https://example.com/order.json",
  "type": "object",
  "properties": {
    "customer": { "$ref": "person.json" },
    "items": {
      "type": "array",
      "items": { "$ref": "product.json" }
    }
  }
}
```

## Security Considerations

Based on the specification, Draft 05 includes several security considerations:

### Schema and Instance Security
- **JSON Security**: All RFC 7159 JSON security considerations apply
- **Untrusted Content**: Both schemas and instances frequently written by untrusted parties
- **Resource Consumption**: Validators should prevent excessive system resource usage
- **Infinite Loops**: Validators MUST NOT fall into infinite loops

### Schema Hijacking Prevention
- **ID Conflicts**: Servers must prevent malicious parties from changing functionality of existing schemas
- **Similar IDs**: Protect against schemas with pre-existing or very similar "id" values
- **Validation**: Proper validation of "id" and "$ref" URI formats

### HTTP Usage Security
- **Caching**: Proper HTTP caching to prevent excessive network requests
- **User-Agent**: Clients should identify themselves properly
- **From Header**: Enable server operators to contact misbehaving script owners

## Draft 05 Advantages

1. **Simplicity**: Straightforward reference model
2. **Compatibility**: Similar to widely-used Draft 04
3. **Foundation**: Basis for later improvements
4. **Stability**: Consistent with established patterns
5. **Migration**: Easy upgrade path from Draft 04

## Historical Context

Draft 05 represents an important transitional period in JSON Schema development:

- **Wright Era Beginning**: Austin Wright's first major draft
- **Specification Cleanup**: Improved organization and clarity
- **Foundation Building**: Established patterns for future drafts
- **Limited Adoption**: Overshadowed by Draft 04 and later Draft 07
- **Bridge Version**: Connected Zyp era (Draft 04) with modern era (Draft 06+)

This document provides the foundation for implementing JSON Schema Draft 05 reference resolution in a reference handler library, emphasizing the legacy "id" keyword usage and simple reference model that characterized this transitional specification.
