Original documentation: https://json-schema.org/draft-07/draft-handrews-json-schema-01

## JSON Schema: A Media Type for Describing JSON Documents (Draft 07)

**Authors**: Austin Wright (Ed.), Henry Andrews (Ed.)  
**Status**: Internet-Draft (draft-handrews-json-schema-01)  
**Date**: March 19, 2018  
**Expires**: September 20, 2018

**Media Types**:
- `application/schema+json` - JSON Schema documents
- `application/schema-instance+json` - JSON documents validated by schemas

**Key Characteristics**: Widely adopted stable draft, simpler than later versions, foundation for many implementations.

## 7. The "$schema" Keyword

The "$schema" keyword is both used as a JSON Schema version identifier and as the identifier of a resource which is itself a JSON Schema, which describes the set of valid schemas written for this particular version.

### Requirements

| Aspect | Requirement |
|--------|-------------|
| **Value Format** | MUST be a URI (containing a scheme) and this URI MUST be normalized |
| **Schema Validation** | Current schema MUST be valid against the meta-schema identified by this URI |
| **Resource Media Type** | Retrievable resource SHOULD be of media type `application/schema+json` |
| **Placement** | SHOULD be used in a root schema, MUST NOT appear in subschemas |

## 8. Base URI and Dereferencing

To differentiate between schemas in a vast ecosystem, schemas are identified by URI, and can embed references to other schemas by specifying their URI.

### 8.1. Initial Base URI

**RFC3986 Section 5.1** defines how to determine the default base URI of a document.

#### Base URI Sources (in precedence order)

1. **Explicit Base URI**: `$id` keyword (embedded in content)
2. **Document Source**: RFC 3986 section 5 determination
3. **Implementation Default**: RFC 3986 Section 5.1.4 fallback

The initial base URI of a schema is the URI at which it was found, whether that was a network location, a local filesystem, or any other situation identifiable by a URI of any known scheme.

### 8.2. The "$id" Keyword

The "$id" keyword defines a URI for the schema, and the base URI that other URI references within the schema are resolved against.

#### Key Properties

- **Schema Identifier**: Defines a URI for the schema
- **Base URI Function**: Establishes base URI for other URI references within the schema
- **Subschema Support**: Can appear in subschemas to define their identifier

#### Value Requirements

| Requirement | Description |
|-------------|-------------|
| **Type** | MUST be a string |
| **Format** | MUST represent a valid URI-reference |
| **Normalization** | SHOULD be normalized |
| **Resolution** | MUST resolve to an absolute-URI |
| **Fragment Handling** | MAY contain a fragment |

#### 8.2.1. Identifying the Root Schema

The root schema of a JSON Schema document SHOULD contain an "$id" keyword with an absolute-URI (containing a scheme, but no fragment).

#### 8.2.2. Changing the Base URI Within a Schema File

The "$id" keyword can be used to alter the base URI for part of the document, such as when embedding a subschema from another resource.

```json
{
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

#### 8.2.3. Location-Independent Identifiers

Plain name fragments can be used with "$id" to create location-independent identifiers:

```json
{
  "$id": "https://example.com/root.json",
  "definitions": {
    "A": { "$id": "#foo" },
    "B": { "$id": "#bar" }
  }
}
```

### 8.3. Schema References With "$ref"

The "$ref" keyword is used to reference a schema, and provides the ability to validate recursive structures through self-reference.

#### $ref Requirements

| Requirement | Description |
|-------------|-------------|
| **Type** | MUST be a string |
| **Format** | MUST be a URI-Reference |
| **Resolution** | Resolved against current base URI |
| **Behavior** | Results are the results of referenced schema |
| **Exclusivity** | Other keywords in the same schema object SHOULD be ignored |

**Important**: In Draft 07, keywords alongside "$ref" are typically ignored (unlike later drafts).

#### $ref Examples

##### Internal Reference
```json
{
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

##### External Reference
```json
{
  "type": "object",
  "properties": {
    "billing_address": { "$ref": "address.json" },
    "shipping_address": { "$ref": "address.json" }
  }
}
```

##### Fragment Reference
```json
{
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

#### 8.3.1. Loading a Referenced Schema

The use of URIs to identify remote schemas does not necessarily mean anything is downloaded, but instead JSON Schema implementations SHOULD understand ahead of time which schemas they will be using, and the URIs that identify them.

#### 8.3.2. Dereferencing

Schemas can be identified by any URI that has been given to them, including a JSON Pointer or their URI given directly by "$id". In all cases, dereferencing a "$ref" reference involves first resolving its value as a URI reference against the current base URI per RFC 3986.

## 9. Comments With "$comment"

The "$comment" keyword is reserved for comments from schema authors to readers or maintainers of the schema. The value of this keyword MUST be a string. Implementations MUST NOT present this string to end users. Tools for editing schemas SHOULD support displaying and editing this keyword.

## Definitions Object (Legacy)

Draft 07 uses the "definitions" keyword (not "$defs") for reusable schema definitions:

```json
{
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

### 1. **Simplified Reference Model**
- Support only `$ref` keyword for references (no recursive or dynamic references)
- Handle keyword exclusivity (other keywords alongside `$ref` typically ignored)
- Implement straightforward base URI resolution via `$id`

### 2. **Base URI Resolution**
- Support `$id` in root schema and subschemas
- Handle absolute URIs and URI-references
- Implement proper RFC 3986 base URI resolution
- Support plain name fragments for location independence

### 3. **Legacy "definitions" Support**
- Use "definitions" keyword (not "$defs")
- Support common pattern: `#/definitions/{name}`
- Handle migration to later drafts that use "$defs"

### 4. **Fragment Resolution**
- Support JSON Pointer fragments (RFC 6901)
- Handle plain name fragments via `$id`
- Resolve fragments against appropriate base URI

### 5. **Cross-Document References**
- Support external schema loading
- Handle relative URI resolution
- Implement proper caching and loading strategies
- Validate external reference security

### 6. **Circular Reference Handling**
- Detect infinite recursion in self-referencing schemas
- Implement proper loop detection
- Support recursive data structure validation

### 7. **Schema Loading and Caching**
- Pre-load known schemas and their URIs
- Support both network and local file loading
- Implement HTTP caching headers support
- Handle schema association and mapping

### 8. **Error Handling**
- Invalid URI formats in `$id` and `$ref`
- Missing reference targets
- Circular reference detection
- Network/file access errors

### 9. **Performance Optimization**
- Cache resolved references
- Optimize JSON Pointer resolution
- Support lazy loading of external schemas
- Minimize redundant URI resolution

### 10. **Security Considerations**
- Validate external reference URLs (SSRF prevention)
- Sanitize file paths for local references
- Implement timeouts for external loading
- Handle untrusted schema sources safely

## Critical Differences from Other Versions

| Feature | Draft 07 | Draft 2019-09 | Draft 2020-12 | Notes |
|---------|----------|---------------|---------------|-------|
| **Reference Keywords** | `$ref` only | `$ref`, `$recursiveRef` | `$ref`, `$dynamicRef` | Simpler in Draft 07 |
| **Adjacent Keywords** | Ignored with `$ref` | Allowed | Allowed | Major difference |
| **Definitions Location** | `definitions` | `$defs` | `$defs` | Legacy keyword |
| **Anchor Support** | Plain name fragments via `$id` | `$anchor` keyword | `$anchor`, `$dynamicAnchor` | Limited in Draft 07 |
| **Vocabulary System** | None | `$vocabulary` | `$vocabulary` | Not present in Draft 07 |
| **Meta-Schema Extensions** | Limited | Advanced | Enhanced | Simple in Draft 07 |
| **Compound Documents** | Informal | Informal | Formal specification | No formal bundling |

## Draft 07 Advantages

1. **Simplicity**: Easier to understand and implement than later drafts
2. **Stability**: Widely adopted and well-tested in production
3. **Compatibility**: Broad tool and library support
4. **Performance**: Simpler resolution logic means better performance
5. **Predictability**: Fewer edge cases and complex behaviors

## Migration Considerations

### From Draft 07 to Later Versions

1. **Update Definitions**: `definitions` → `$defs`
2. **Handle Adjacent Keywords**: Understand new behavior with `$ref`
3. **Add Advanced Features**: Support anchors, vocabularies, dynamic references
4. **Update Meta-Schemas**: Handle vocabulary declarations

### Maintaining Draft 07 Support

1. **Legacy Compatibility**: Continue supporting `definitions` keyword
2. **Simple Reference Model**: Maintain `$ref`-only approach
3. **Keyword Exclusivity**: Preserve Draft 07 `$ref` behavior
4. **Fragment Handling**: Support plain name fragments via `$id`

## Common Usage Patterns

### Basic Schema with Internal References
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "$id": "https://example.com/person.json",
  "type": "object",
  "properties": {
    "name": { "type": "string" },
    "address": { "$ref": "#/definitions/address" }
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

### Cross-Document References
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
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

This document provides the foundation for implementing JSON Schema Draft 07 reference resolution in a reference handler library, emphasizing the simplicity and stability that made this draft widely adopted in production systems.
