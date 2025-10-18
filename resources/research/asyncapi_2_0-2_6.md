Original documentation: https://tools.ietf.org/html/draft-pbryan-zyp-json-ref-03

## AsyncAPI Specification v2.0 - v2.6 Reference Handling

**Key Stability**: Reference handling remains unchanged across AsyncAPI versions 2.0 through 2.6.

## JSON Reference Foundation

AsyncAPI references are based on the [JSON Reference specification (draft-pbryan-zyp-json-ref-03)](https://tools.ietf.org/html/draft-pbryan-zyp-json-ref-03), which defines the fundamental mechanism for referencing JSON values.

### JSON Reference Specification (RFC Draft)

**Authors**: Paul C. Bryan (Salesforce.com), Kris Zyp (SitePen)  
**Status**: Expired Internet-Draft (individual submission)  
**Date**: September 16, 2012

## JSON Reference Syntax

A JSON Reference is a JSON object containing a member named "$ref" with a JSON string value.

### Basic Structure

```json
{ "$ref": "http://example.com/example.json#/foo/bar" }
```

### Key Rules

1. **Required Field**: Must contain a "$ref" member with string value
2. **URI Content**: The "$ref" string value contains a URI (RFC3986)
3. **Additional Members**: Any members other than "$ref" SHALL be ignored
4. **URI Validation**: Error condition if string doesn't conform to URI syntax

## Reference Object in AsyncAPI

A simple object to allow referencing other components in the specification, internally and externally.

### AsyncAPI-Specific Rules

- **JSON Reference Compliance**: Follows the same structure, behavior and rules as JSON Reference
- **Format Restriction**: SHALL only be used to refer to schemas formatted in JSON or YAML
- **YAML Handling**: For YAML-formatted schemas, JSON Reference is applied to the JSON representation
- **Resolution Authority**: Uses JSON Reference specification rules, NOT JSON Schema specification rules

### Fixed Fields

| Field Name | Type | Description |
|------------|------|-------------|
| $ref | string | **REQUIRED.** The reference string. |

**Important**: This object cannot be extended with additional properties and any properties added SHALL be ignored.

## Reference Resolution Rules

### Base URI Resolution

Per RFC3986 Section 5.2:
1. **Relative URIs**: Base URI resolution calculated according to RFC3986
2. **Resolution Context**: Performed relative to the referring document
3. **Fragment Handling**: Fragment resolved per the fragment resolution mechanism of the referrant document

### Fragment Resolution

- **JSON Documents**: Fragment identifier interpreted as JSON Pointer
- **JSON Pointer**: Uses the JSON Pointer specification for fragment resolution
- **Path Resolution**: Fragments like `#/components/schemas/Pet` use JSON Pointer syntax

## Reference Examples

### Internal Component Reference

```json
{
  "$ref": "#/components/schemas/Pet"
}
```

```yaml
$ref: '#/components/schemas/Pet'
```

### External File Reference

```json
{
  "$ref": "Pet.json"
}
```

```yaml
$ref: Pet.yaml
```

### External File with Fragment

```json
{
  "$ref": "definitions.json#/Pet"
}
```

```yaml
$ref: definitions.yaml#/Pet
```

### Absolute URI Reference

```json
{
  "$ref": "http://example.com/schemas/Pet.json#/definitions/Pet"
}
```

```yaml
$ref: 'http://example.com/schemas/Pet.json#/definitions/Pet'
```

## Error Handling

### JSON Reference Error Conditions

1. **Invalid URI**: String value doesn't conform to URI syntax rules
2. **Resolution Failure**: Referenced document or fragment cannot be resolved
3. **Circular References**: Reference chains that create infinite loops
4. **Type Mismatch**: Referenced content doesn't match expected type

### Error Response

Per the JSON Reference specification: "In the event of an error condition, evaluation of the JSON Reference SHOULD fail to complete."

## Security Considerations

### JSON Reference Security (RFC Draft)

1. **No Resolution Guarantee**: A JSON Reference is not guaranteed to resolve to a JSON value
2. **Precautionary Measures**: Implementations SHOULD take appropriate precautions
3. **Circular Structure Prevention**: SHOULD include checks to prevent infinite recursion/iteration

### AsyncAPI-Specific Security

1. **External Reference Validation**: Validate external reference URLs to prevent SSRF attacks
2. **File Path Sanitization**: Sanitize local file references to prevent directory traversal
3. **Resolution Timeouts**: Implement timeouts for external reference resolution
4. **Content Validation**: Validate that resolved content matches expected schema format

## Implementation Considerations

### 1. **JSON Reference Compliance**
- Implement full RFC3986 URI resolution
- Support JSON Pointer fragment resolution
- Handle both absolute and relative URI references
- Validate URI syntax according to RFC3986

### 2. **AsyncAPI-Specific Handling**
- Restrict references to JSON/YAML formatted schemas
- Convert YAML to JSON representation for reference resolution
- Use JSON Reference resolution rules (not JSON Schema rules)
- Ignore additional properties in Reference Objects

### 3. **Cross-Document Resolution**
- Support external document loading
- Handle network and file system access
- Implement proper base URI calculation
- Cache resolved documents for performance

### 4. **Error Management**
- Detect and handle circular references
- Provide meaningful error messages for resolution failures
- Implement graceful degradation for network failures
- Validate referenced content types

### 5. **Performance Optimization**
- Cache resolved references to avoid repeated resolution
- Implement lazy loading for external references
- Optimize JSON Pointer fragment resolution
- Support streaming for large documents

### 6. **YAML/JSON Interoperability**
- Handle YAML to JSON conversion consistently
- Preserve semantic meaning during conversion
- Support mixed YAML/JSON reference scenarios
- Maintain proper encoding during resolution

## Version Consistency (AsyncAPI 2.0 - 2.6)

### Stable Reference Features

1. **JSON Reference Foundation**: Consistent use of JSON Reference specification
2. **Syntax Stability**: $ref syntax unchanged across versions
3. **Resolution Rules**: Same base URI and fragment resolution rules
4. **Error Handling**: Consistent error conditions and responses
5. **Security Model**: Same security considerations apply

### Implementation Benefits

- **Single Implementation**: One reference handler supports all AsyncAPI 2.x versions
- **Migration Safety**: No reference-related breaking changes
- **Tool Compatibility**: Reference tools work across version range
- **Learning Curve**: Single reference model to understand

## Differences from OpenAPI References

| Aspect | AsyncAPI 2.0-2.6 | OpenAPI 3.0+ |
|--------|-------------------|---------------|
| **Foundation** | JSON Reference draft-03 | JSON Reference + extensions |
| **Additional Fields** | None (ignored) | summary, description (3.1+) |
| **Resolution Authority** | JSON Reference spec | JSON Reference + JSON Schema |
| **Format Restrictions** | JSON/YAML schemas only | Any referenceable object |
| **Extension Support** | No extensions allowed | Custom extensions possible |

This stability in reference handling across AsyncAPI 2.0-2.6 makes it easier to implement consistent tooling and ensures backward compatibility throughout the AsyncAPI 2.x series.