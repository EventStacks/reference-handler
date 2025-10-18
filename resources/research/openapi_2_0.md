Original documentation: https://spec.openapis.org/oas/v2.0.html

## OpenAPI Specification v2.0 (fka Swagger 2.0)

**Publication Date**: September 8, 2014  
**Key Note**: This is the legacy version that predates modern JSON Schema standards and advanced reference capabilities.

## Core Architecture Differences from 3.x

### 1. **Simplified Reference Model**
- No `$self` field support
- No JSON Schema 2020-12 features
- Limited to basic JSON Reference (RFC6901)
- No summary/description in Reference Objects

### 2. **Legacy Schema System**
- Based on JSON Schema Draft 4 (very limited)
- Custom schema extensions for OpenAPI-specific needs
- No `$id`, `$anchor`, or `$dynamicRef` support
- Single `definitions` section instead of `components`

## 6.4.17 Reference Object

A simple object to allow referencing other components in the specification.

### 6.4.17.1 Fixed Fields

| Field Name | Type | Description |
|------------|------|-------------|
| $ref | string | **REQUIRED.** The reference string. |

**Critical Limitations**:
- **No summary or description fields** (added in OpenAPI 3.1)
- Cannot be extended with additional properties
- Must use JSON Reference format only

### 6.4.17.2 Reference Object Example

```json
{
  "$ref": "#/definitions/Pet"
}
```

```yaml
$ref: '#/definitions/Pet'
```

### 6.4.17.3 Relative Schema File Example

```json
{
  "$ref": "Pet.json"
}
```

```yaml
$ref: Pet.yaml
```

### 6.4.17.4 Relative Files With Embedded Schema Example

```json
{
  "$ref": "definitions.json#/Pet"
}
```

```yaml
$ref: definitions.yaml#/Pet
```

## 6.4.18 Schema Object

The Schema Object allows the definition of input and output data types. This object is based on the JSON Schema Specification Draft 4 and uses a predefined subset of it. On top of this subset, there are extensions provided by this specification to allow for more complete documentation.

### Key Schema Properties for Reference Handling

| Property | Type | Description |
|----------|------|-------------|
| $ref | string | JSON Reference to another schema |
| allOf | [Schema Object] | Array of schemas for composition |
| properties | Map[string, Schema Object] | Object property schemas |
| additionalProperties | boolean \| Schema Object | Schema for additional properties |
| items | Schema Object | Schema for array items |

### Critical Differences from Later Versions

1. **No oneOf/anyOf**: Only `allOf` is supported for composition
2. **No if/then/else**: Conditional schemas not supported
3. **Limited JSON Schema**: Only Draft 4 subset
4. **No $id support**: Cannot define schema identifiers
5. **Default additionalProperties**: `false` (differs from OpenAPI 3.0+)

## 6.4.20 Definitions Object

Holds data types that can be consumed and produced by operations. These data types can be primitives, arrays, or models.

### 6.4.20.1 Patterned Fields

| Field Pattern | Type | Description |
|---------------|------|-------------|
| {name} | Schema Object | A single definition, mapping a "name" to the schema it defines. |

### 6.4.20.2 Definitions Object Example

```json
{
  "Category": {
    "type": "object",
    "properties": {
      "id": {
        "type": "integer",
        "format": "int64"
      },
      "name": {
        "type": "string"
      }
    }
  },
  "Tag": {
    "type": "object",
    "properties": {
      "id": {
        "type": "integer",
        "format": "int64"
      },
      "name": {
        "type": "string"
      }
    }
  }
}
```

## Base URI and Reference Resolution

### Base URI Determination (Simplified)

OpenAPI 2.0 uses a much simpler base URI resolution strategy:

1. **Document Location**: Primary source is the document's retrieval URI
2. **No $self Support**: Cannot override base URI within content
3. **Simple Relative Resolution**: Relative references resolved against document location
4. **No JSON Schema $id**: Cannot define custom base URIs for schemas

### Fragment Resolution

- **JSON Pointer Only**: Fragments interpreted as JSON Pointers (RFC6901)
- **Limited Scope**: Only `#/definitions/{name}` and similar patterns supported
- **No Anchor Support**: No plain name fragments like JSON Schema $anchor

## Reference Resolution Examples

### Internal Reference

```yaml
swagger: "2.0"
info:
  title: Pet Store API
  version: "1.0"
paths:
  /pets/{id}:
    get:
      responses:
        200:
          description: A pet
          schema:
            $ref: "#/definitions/Pet"
definitions:
  Pet:
    type: object
    properties:
      name:
        type: string
      category:
        $ref: "#/definitions/Category"
  Category:
    type: object
    properties:
      name:
        type: string
```

### External Reference

```yaml
swagger: "2.0"
info:
  title: Pet Store API
  version: "1.0"
paths:
  /pets/{id}:
    get:
      responses:
        200:
          description: A pet
          schema:
            $ref: "models/Pet.yaml#/Pet"
```

## Legacy Components Structure

Unlike OpenAPI 3.x with its unified `components` object, OpenAPI 2.0 uses separate top-level sections:

| Section | Purpose |
|---------|---------|
| definitions | Schema definitions (equivalent to `components/schemas`) |
| parameters | Parameter definitions (equivalent to `components/parameters`) |
| responses | Response definitions (equivalent to `components/responses`) |
| securityDefinitions | Security scheme definitions (equivalent to `components/securitySchemes`) |

## Key Implementation Considerations

### 1. **Simplified Reference Resolution**
- No complex base URI resolution rules
- Document location is primary base URI source
- Simple relative reference resolution against document URI
- No support for $self or $id-based base URI override

### 2. **Limited Schema Features**
- JSON Schema Draft 4 subset only
- No oneOf, anyOf, if/then/else support
- No $id, $anchor, or dynamic references
- Default additionalProperties is `false`

### 3. **Legacy Reference Patterns**
- References primarily to `#/definitions/{name}`
- External references to other Swagger 2.0 documents
- No cross-document schema composition features
- Simple JSON Pointer fragment resolution

### 4. **Backward Compatibility Requirements**
- Must handle legacy Swagger 2.0 documents
- Convert to modern OpenAPI 3.x format when migrating
- Support legacy reference patterns in migration tools
- Maintain semantic equivalence during conversion

### 5. **Security Considerations**
- Same SSRF protection needed for external references
- File path validation for local references
- Timeout handling for external document retrieval
- No additional security features compared to later versions

### 6. **Performance Optimization**
- Simpler caching strategy due to lack of $id
- No dynamic reference resolution overhead
- Straightforward circular reference detection
- Less complex base URI calculation

### 7. **Migration Support**
- Convert `definitions` → `components/schemas`
- Update reference paths: `#/definitions/Pet` → `#/components/schemas/Pet`
- Handle schema feature gaps (oneOf, anyOf, etc.)
- Preserve semantic meaning during conversion

### 8. **Error Handling**
- Invalid reference formats
- Missing definition targets
- Unsupported schema features when migrating
- Network/file access errors for external references

## Version Evolution Path

**Migration from 2.0 → 3.0+**:
1. Convert definitions structure to components
2. Update all reference paths
3. Enhance schemas with modern JSON Schema features
4. Add support for new reference capabilities
5. Implement $self field for base URI control

**Key Differences to Handle**:
- Schema Draft 4 → Draft Wright-00/2020-12
- Simple definitions → Components structure  
- Limited references → Enhanced Reference Objects
- Document-based base URI → Content-based base URI options
