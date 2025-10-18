Original documentation: https://json-schema.org/draft-06/draft-wright-json-schema-01

## JSON Schema: A Media Type for Describing JSON Documents (Draft 06)

**Authors**: Austin Wright (Ed.), Henry Andrews (Ed.)  
**Status**: Internet-Draft (draft-wright-json-schema-01)  
**Date**: April 21, 2017  
**Expires**: October 23, 2017

**Media Type**: `application/schema+json` - JSON Schema documents

**Key Characteristics**: Transitional draft introducing `$id` keyword, foundation for Draft 07 stability.

## 7. The "$schema" Keyword

The "$schema" keyword is both used as a JSON Schema version identifier and as the identifier of a resource which is itself a JSON Schema, which describes the set of valid schemas written for this particular version.

### Requirements

| Aspect | Requirement |
|--------|-------------|
| **Value Format** | MUST be a URI (containing a scheme) and this URI MUST be normalized |
| **Schema Validation** | Current schema MUST be valid against the meta-schema identified by this URI |
| **Resource Media Type** | Retrievable resource SHOULD be of media type `application/schema+json` |
| **Placement** | SHOULD be used in a root schema, SHOULD NOT appear in subschemas |

**Note**: Draft 06 recommends against `$schema` in subschemas (stricter than some earlier drafts).

## 8. Schema References With "$ref"

The "$ref" keyword is used to reference a schema, and provides the ability to validate recursive structures through self-reference.

### $ref Requirements

| Requirement | Description |
|-------------|-------------|
| **Type** | MUST be a string |
| **Format** | MUST be a URI-Reference |
| **Resolution** | Resolved against current base URI |
| **Behavior** | Results are the results of referenced schema |
| **Exclusivity** | Other keywords in the same schema object SHOULD be ignored |

**Critical**: In Draft 06, keywords alongside "$ref" are ignored (similar to Draft 07).

### $ref Examples

#### Internal Reference
```json
{
  "$schema": "http://json-schema.org/draft-06/schema#",
  "$id": "https://example.com/person.json",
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
  "$schema": "http://json-schema.org/draft-06/schema#",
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
  "$schema": "http://json-schema.org/draft-06/schema#",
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

## 9. Base URI and Dereferencing

To differentiate between schemas in a vast ecosystem, schemas are identified by URI, and can embed references to other schemas by specifying their URI.

### 9.1. Initial Base URI

**RFC3986 Section 5.1** defines how to determine the default base URI of a document.

The initial base URI of a schema is the URI at which it was found, whether that was a network location, a local filesystem, or any other situation identifiable by a URI of any known scheme.

### 9.2. The "$id" Keyword

**Major Innovation**: Draft 06 introduces the "$id" keyword (replacing "id" from earlier drafts).

The "$id" keyword defines a URI for the schema, and the base URI that other URI references within the schema are resolved against.

#### Key Properties

- **Schema Identifier**: Defines a URI for the schema
- **Base URI Function**: Establishes base URI for other URI references within the schema
- **Subschema Support**: Can appear in subschemas to define their identifier
- **Keyword Prefix**: Uses "$" prefix (new in Draft 06)

#### Value Requirements

| Requirement | Description |
|-------------|-------------|
| **Type** | MUST be a string |
| **Format** | MUST represent a valid URI-reference |
| **Normalization** | SHOULD be normalized |
| **Resolution** | MUST resolve to an absolute-URI |
| **Fragment Handling** | MAY contain a fragment |

#### 9.2.1. Internal References

The "$id" keyword can be used to create internal references within a schema document:

```json
{
  "$schema": "http://json-schema.org/draft-06/schema#",
  "$id": "https://example.com/root.json",
  "definitions": {
    "A": { "$id": "#foo" },
    "B": { "$id": "#bar" }
  }
}
```

This creates the following identifiable schemas:
- `https://example.com/root.json#foo`
- `https://example.com/root.json#bar`

#### 9.2.2. External References

The "$id" keyword can reference external schemas:

```json
{
  "$schema": "http://json-schema.org/draft-06/schema#",
  "$id": "https://example.com/root.json",
  "definitions": {
    "A": { "type": "integer" },
    "B": {
      "$id": "other.json",
      "type": "string"
    },
    "C": {
      "$id": "urn:uuid:ee564b8a-7a87-4125-8c96-e9f123d6766f",
      "type": "string"
    }
  }
}
```

## Boolean Schemas

**Innovation**: Draft 06 allows schemas to be boolean values:

- **`true`**: Always validates successfully
- **`false`**: Always fails validation

```json
{
  "type": "object",
  "properties": {
    "name": { "type": "string" },
    "internal": true,
    "restricted": false
  }
}
```

## Definitions Object (Legacy)

Draft 06 uses the "definitions" keyword (not "$defs") for reusable schema definitions:

```json
{
  "$schema": "http://json-schema.org/draft-06/schema#",
  "$id": "https://example.com/person.json",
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

### 1. **$id Keyword Transition**
- Support new "$id" keyword (replacing "id")
- Handle both "$id" and legacy "id" for backward compatibility
- Implement proper "$" prefix recognition
- Validate "$id" format and resolution requirements

### 2. **Boolean Schema Support**
- Handle boolean `true` and `false` as valid schemas
- Implement appropriate validation logic for boolean schemas
- Support boolean schemas in reference resolution
- Handle boolean schemas in schema composition

### 3. **Enhanced Reference Model**
- Support `$ref` keyword with exclusivity behavior
- Handle keyword ignoring alongside `$ref`
- Implement proper base URI resolution via `$id`
- Support both internal and external references

### 4. **Base URI Resolution**
- Implement RFC 3986 compliant base URI determination
- Support `$id` in root schema and subschemas
- Handle absolute URIs and URI-references
- Support fragment-based internal references

### 5. **Legacy "definitions" Support**
- Use "definitions" keyword (not "$defs")
- Support common pattern: `#/definitions/{name}`
- Handle migration from earlier "id" keyword
- Prepare for future "$defs" transition

### 6. **Fragment Resolution**
- Support JSON Pointer fragments (RFC 6901)
- Handle plain name fragments via `$id`
- Resolve fragments against appropriate base URI
- Support location-independent identifiers

### 7. **Cross-Document References**
- Support external schema loading
- Handle relative URI resolution against `$id` base
- Implement proper caching and loading strategies
- Validate external reference security

### 8. **Schema Loading and Validation**
- Pre-load known schemas and their URIs
- Support both network and local file loading
- Validate schemas against Draft 06 meta-schema
- Handle schema association and mapping

### 9. **Error Handling**
- Invalid URI formats in `$id` and `$ref`
- Missing reference targets
- Circular reference detection
- Boolean schema validation errors

### 10. **Performance and Security**
- Cache resolved references efficiently
- Optimize JSON Pointer resolution
- Implement security measures for external loading
- Handle untrusted schema sources safely

## Critical Differences from Other Versions

| Feature | Draft 06 | Draft 04 | Draft 07 | Notes |
|---------|----------|----------|----------|-------|
| **ID Keyword** | `$id` | `id` | `$id` | Major transition in Draft 06 |
| **Boolean Schemas** | Supported | Not supported | Supported | New in Draft 06 |
| **Adjacent Keywords** | Ignored with `$ref` | Ignored with `$ref` | Ignored with `$ref` | Consistent behavior |
| **Definitions Location** | `definitions` | `definitions` | `definitions` | Consistent across versions |
| **$schema Placement** | SHOULD NOT in subschemas | Less strict | SHOULD NOT in subschemas | Stricter guidance |
| **Keyword Prefix** | `$` prefix for core keywords | Mixed prefixes | `$` prefix for core keywords | Standardization in Draft 06 |

## Draft 06 Innovations

1. **$id Keyword**: Replaced "id" with "$id" for consistency
2. **Boolean Schemas**: Introduced `true`/`false` as valid schemas
3. **Keyword Standardization**: All core keywords use "$" prefix
4. **Stricter Guidelines**: Clearer rules about `$schema` placement
5. **Foundation for Draft 07**: Established patterns used in Draft 07

## Migration Considerations

### From Draft 04 to Draft 06

1. **Update ID Keyword**: `id` → `$id`
2. **Add Boolean Schema Support**: Handle `true`/`false` schemas
3. **Update Meta-Schema**: Use Draft 06 meta-schema URI
4. **Keyword Prefix**: Ensure all core keywords use "$" prefix

### From Draft 06 to Draft 07

1. **Minimal Changes**: Very similar reference handling
2. **Add $comment**: Support new comment keyword
3. **Enhanced Examples**: More comprehensive examples in Draft 07
4. **Stability**: Draft 07 provides more stability guarantees

## Common Usage Patterns

### Basic Schema with $id
```json
{
  "$schema": "http://json-schema.org/draft-06/schema#",
  "$id": "https://example.com/person.json",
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
  "$schema": "http://json-schema.org/draft-06/schema#",
  "$id": "https://example.com/family.json",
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

### Boolean Schema Usage
```json
{
  "$schema": "http://json-schema.org/draft-06/schema#",
  "type": "object",
  "properties": {
    "name": { "type": "string" },
    "metadata": true,
    "private": false
  }
}
```

### Cross-Document References
```json
{
  "$schema": "http://json-schema.org/draft-06/schema#",
  "$id": "https://example.com/order.json",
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

## Draft 06 Advantages

1. **Keyword Consistency**: Standardized "$" prefix for core keywords
2. **Boolean Schemas**: Simplified validation with `true`/`false`
3. **Improved $id**: Better URI handling than legacy "id"
4. **Foundation**: Solid base for Draft 07 improvements
5. **Transition**: Smooth migration path from Draft 04

## Security Considerations

- **URI Validation**: Validate `$id` and `$ref` URI formats
- **External Loading**: Secure handling of external schema references
- **Infinite Loops**: Prevent infinite recursion in self-references
- **Resource Consumption**: Limit schema parsing resource usage
- **Schema Hijacking**: Prevent malicious schema replacement via `$id`

This document provides the foundation for implementing JSON Schema Draft 06 reference resolution in a reference handler library, emphasizing the key transitions (especially the `$id` keyword) and boolean schema support that distinguish this draft as an important stepping stone between Draft 04 and the stable Draft 07.
