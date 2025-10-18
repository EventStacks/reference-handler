Original documentation: https://spec.openapis.org/oas/v3.0.0

## 4.6 Relative References in URLs

Unless specified otherwise, all properties that are URLs MAY be relative references as defined by RFC3986. Relative references are resolved using the URLs defined in the Server Object as a Base URL.

## 4.7.24 Reference Object

A simple object to allow referencing other components in the specification.

The Reference Object is a JSON Reference that uses a JSON Pointer as its value. For this specification, only canonical dereferencing is supported.

### 4.7.24.1 Fixed Fields

| Field Name | Type | Description |
|------------|------|-------------|
| $ref | string | **REQUIRED.** The reference string. |

This object cannot be extended with additional properties and any properties added SHALL be ignored.

### 4.7.24.2 Reference Object Example

```json
{
	"$ref": "#/components/schemas/Pet"
}
```

```yaml
$ref: '#/components/schemas/Pet'
```

### 4.7.24.3 Relative Schema Document Example

```json
{
  "$ref": "Pet.json"
}
```

```yaml
$ref: Pet.yaml
```

### 4.7.24.4 Relative Documents With Embedded Schema Example

```json
{
  "$ref": "definitions.json#/Pet"
}
```

```yaml
$ref: definitions.yaml#/Pet
```

## 4.7.25 Schema Object

The Schema Object allows the definition of input and output data types. These types can be objects, but also primitives and arrays. This object is an extended subset of the JSON Schema Specification Wright Draft 00.

For more information about the properties, see JSON Schema Core and JSON Schema Validation. Unless stated otherwise, the property definitions follow the JSON Schema.

### Key Differences from JSON Schema:

1. **JSON Schema Draft**: OpenAPI 3.0 uses JSON Schema Draft Wright-00 (Draft 5)
2. **$ref handling**: Only canonical dereferencing is supported
3. **additionalProperties**: The default value is `true` (differs from JSON Schema)
4. **nullable**: OpenAPI 3.0 specific keyword for null values
5. **discriminator**: OpenAPI specific keyword for inheritance
6. **readOnly/writeOnly**: OpenAPI specific keywords for property access control
7. **xml**: OpenAPI specific keyword for XML serialization metadata
8. **externalDocs**: OpenAPI specific keyword for external documentation
9. **example**: OpenAPI specific keyword (note: singular, not examples)
10. **deprecated**: OpenAPI specific keyword to mark deprecated schemas

### Important Schema Properties for Reference Handling:

| Property | Type | Description |
|----------|------|-------------|
| $ref | string | JSON Reference to another schema |
| allOf | [Schema Object] | Array of schemas for composition |
| oneOf | [Schema Object] | Array of schemas for exclusive choice |
| anyOf | [Schema Object] | Array of schemas for inclusive choice |
| not | Schema Object | Schema for negation |
| items | Schema Object \| [Schema Object] | Schema for array items |
| additionalProperties | boolean \| Schema Object | Schema for additional properties |
| properties | Map[string, Schema Object] | Object property schemas |

## JSON Reference Resolution Rules

1. **Fragment Resolution**: Fragments are resolved using JSON Pointer (RFC6901)
2. **Relative Reference Base**: Resolved against the Server Object URLs or document location
3. **Canonical Dereferencing Only**: Non-canonical references are not supported
4. **Cross-Document References**: References can point to external documents
5. **Circular References**: Must be handled to prevent infinite loops

## Components Object

The Components Object holds a set of reusable objects for different aspects of the OAS. All objects defined within the components object will have no effect on the API unless they are explicitly referenced from properties outside the components object.

### Components Object Structure

| Field Name | Type | Description |
|------------|------|-------------|
| schemas | Map[string, Schema Object \| Reference Object] | Reusable Schema Objects |
| responses | Map[string, Response Object \| Reference Object] | Reusable Response Objects |
| parameters | Map[string, Parameter Object \| Reference Object] | Reusable Parameter Objects |
| examples | Map[string, Example Object \| Reference Object] | Reusable Example Objects |
| requestBodies | Map[string, Request Body Object \| Reference Object] | Reusable Request Body Objects |
| headers | Map[string, Header Object \| Reference Object] | Reusable Header Objects |
| securitySchemes | Map[string, Security Scheme Object \| Reference Object] | Reusable Security Scheme Objects |
| links | Map[string, Link Object \| Reference Object] | Reusable Link Objects |
| callbacks | Map[string, Callback Object \| Reference Object] | Reusable Callback Objects |

## Key Implementation Considerations

### 1. Reference Resolution Strategy
- Support both internal (#/components/schemas/Pet) and external (Pet.yaml) references
- Implement proper base URL resolution using Server Objects
- Handle relative references correctly according to RFC3986

### 2. Schema Validation Context
- OpenAPI 3.0 uses JSON Schema Draft Wright-00 (Draft 5)
- Default `additionalProperties` is `true` (not `false` as in JSON Schema)
- Support OpenAPI-specific keywords: nullable, discriminator, readOnly, writeOnly, xml, externalDocs, example, deprecated

### 3. Circular Reference Handling
- Detect and prevent infinite loops during resolution
- Implement reference tracking to identify circular dependencies
- Support lazy resolution for circular references

### 4. Error Handling
- Invalid reference formats
- Missing reference targets
- Circular reference detection
- Network/file access errors for external references

### 5. Performance Considerations
- Cache resolved references to avoid repeated resolution
- Support streaming/lazy loading for large documents
- Optimize for common reference patterns

### 6. Security Considerations
- Validate external reference URLs to prevent SSRF attacks
- Implement timeouts for external reference resolution
- Sanitize file paths for local file references

### 7. Compatibility Notes
- OpenAPI 3.0 is more restrictive than later versions
- No support for $self field (introduced in 3.2)
- No support for summary/description in Reference Objects (introduced in 3.1)
- Limited to JSON Schema Draft Wright-00 features
