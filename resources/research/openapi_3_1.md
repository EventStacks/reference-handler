Original documentation: https://spec.openapis.org/oas/v3.1.0

## 4.6 Relative References in URIs

Unless specified otherwise, all properties that are URIs MAY be relative references as defined by RFC3986 Section 4.2.

Relative references, including those in Reference Objects, PathItem Object $ref fields, Link Object operationRef fields and Example Object externalValue fields, are resolved using the referring document as the Base URI according to RFC3986 Section 5.2.

If a URI contains a fragment identifier, then the fragment should be resolved per the fragment resolution mechanism of the referenced document. If the representation of the referenced document is JSON or YAML, then the fragment identifier SHOULD be interpreted as a JSON-Pointer as per RFC6901.

**Critical for Schema Objects**: Relative references in Schema Objects, including any that appear as $id values, use the nearest parent $id as a Base URI, as described by JSON Schema Specification Draft 2020-12. If no parent schema contains an $id, then the Base URI MUST be determined according to RFC3986 Section 5.1.

## 4.7 Relative References in URLs

Unless specified otherwise, all properties that are URLs MAY be relative references as defined by RFC3986 Section 4.2. Unless specified otherwise, relative references are resolved using the URLs defined in the Server Object as a Base URL. Note that these themselves MAY be relative to the referring document.

## 4.8.23 Reference Object

A simple object to allow referencing other components in the OpenAPI document, internally and externally.

The $ref string value contains a URI (RFC3986), which identifies the location of the value being referenced.

### 4.8.23.1 Fixed Fields

| Field Name | Type | Description |
|------------|------|-------------|
| $ref | string | **REQUIRED.** The reference identifier. This MUST be in the form of a URI. |
| summary | string | A short summary which by default SHOULD override that of the referenced component. If the referenced object-type does not allow a summary field, then this field has no effect. |
| description | string | A description which by default SHOULD override that of the referenced component. CommonMark syntax MAY be used for rich text representation. If the referenced object-type does not allow a description field, then this field has no effect. |

This object cannot be extended with additional properties and any properties added SHALL be ignored.

**Important**: This restriction on additional properties is a difference between Reference Objects and Schema Objects that contain a $ref keyword.

### 4.8.23.2 Reference Object Example

```json
{
	"$ref": "#/components/schemas/Pet"
}
```

```yaml
$ref: '#/components/schemas/Pet'
```

### 4.8.23.3 Relative Schema Document Example

```json
{
  "$ref": "Pet.json"
}
```

```yaml
$ref: Pet.yaml
```

### 4.8.23.4 Relative Documents With Embedded Schema Example

```json
{
  "$ref": "definitions.json#/Pet"
}
```

```yaml
$ref: definitions.yaml#/Pet
```

## 4.8.24 Schema Object

The Schema Object allows the definition of input and output data types. These types can be objects, but also primitives and arrays. This object is a **superset of the JSON Schema Specification Draft 2020-12**.

For more information about the properties, see JSON Schema Core and JSON Schema Validation.

Unless stated otherwise, the property definitions follow those of JSON Schema and do not add any additional semantics. Where JSON Schema indicates that behavior is defined by the application (e.g. for annotations), OAS also defers the definition of semantics to the application consuming the OpenAPI document.

### Key Differences from OpenAPI 3.0:

1. **JSON Schema Draft**: Uses Draft 2020-12 (vs Draft Wright-00 in 3.0)
2. **$ref Enhancements**: Reference Objects now support summary and description fields
3. **Full JSON Schema Support**: Complete superset of JSON Schema 2020-12
4. **$id Support**: Full JSON Schema $id keyword support for base URI resolution
5. **$anchor Support**: JSON Schema $anchor keyword for fragment identifiers
6. **$dynamicRef/$dynamicAnchor**: Advanced recursive reference support
7. **Schema Dialects**: Support for custom schema dialects via $schema keyword

### Important Schema Properties for Reference Handling:

| Property | Type | Description |
|----------|------|-------------|
| $ref | string | JSON Reference to another schema |
| $id | string | JSON Schema identifier for base URI |
| $anchor | string | Plain name fragment identifier |
| $dynamicRef | string | Dynamic reference for recursive schemas |
| $dynamicAnchor | string | Dynamic anchor for recursive schemas |
| $schema | string | Meta-schema identifier |
| allOf | [Schema Object] | Array of schemas for composition |
| oneOf | [Schema Object] | Array of schemas for exclusive choice |
| anyOf | [Schema Object] | Array of schemas for inclusive choice |
| not | Schema Object | Schema for negation |
| if/then/else | Schema Object | Conditional schema application |
| items | Schema Object \| [Schema Object] | Schema for array items |
| additionalProperties | boolean \| Schema Object | Schema for additional properties |
| properties | Map[string, Schema Object] | Object property schemas |
| patternProperties | Map[string, Schema Object] | Pattern-based property schemas |
| dependentSchemas | Map[string, Schema Object] | Conditional schemas based on properties |

### 4.8.24.2.3 Specifying Schema Dialects

It is important for tooling to be able to determine which dialect or meta-schema any given resource wishes to be processed with: JSON Schema Core, JSON Schema Validation, OpenAPI Schema dialect, or some custom meta-schema.

The $schema keyword MAY be present in any root Schema Object, and if present MUST be used to determine which dialect should be used when processing the schema. This allows use of Schema Objects which comply with other drafts of JSON Schema than the default Draft 2020-12 support. Tooling MUST support the OAS dialect schema id, and MAY support additional values of $schema.

To allow use of a different default $schema value for all Schema Objects contained within an OAS document, a jsonSchemaDialect value may be set within the OpenAPI Object. If this default is not set, then the OAS dialect schema id MUST be used for these Schema Objects. The value of $schema within a Schema Object always overrides any default.

When a Schema Object is referenced from an external resource which is not an OAS document (e.g. a bare JSON Schema resource), then the value of the $schema keyword for schemas within that resource MUST follow JSON Schema rules.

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
| pathItems | Map[string, Path Item Object \| Reference Object] | Reusable Path Item Objects |

## JSON Reference Resolution Rules

1. **Fragment Resolution**: Fragments are resolved using JSON Pointer (RFC6901)
2. **Base URI Resolution**: 
   - For Schema Objects: Use nearest parent $id as base URI (JSON Schema 2020-12 rules)
   - For other objects: Use referring document as base URI (RFC3986 Section 5.2)
   - Fallback: Use Server Object URLs or document location
3. **Dynamic References**: Support for $dynamicRef and $dynamicAnchor for recursive schemas
4. **Cross-Document References**: References can point to external documents
5. **Circular References**: Must be handled to prevent infinite loops
6. **Schema Dialects**: Support custom dialects via $schema keyword

## Key Implementation Considerations

### 1. Enhanced Reference Resolution Strategy
- Support summary and description override in Reference Objects
- Implement JSON Schema 2020-12 $id-based base URI resolution for Schema Objects
- Handle $anchor fragments for location-independent identifiers
- Support $dynamicRef/$dynamicAnchor for advanced recursive patterns

### 2. JSON Schema 2020-12 Compatibility
- Full support for JSON Schema Draft 2020-12 features
- Support for if/then/else conditional schemas
- Handle dependentSchemas and patternProperties
- Support prefixItems and unevaluatedProperties

### 3. Schema Dialect Management
- Detect and handle different schema dialects via $schema keyword
- Support jsonSchemaDialect setting in OpenAPI Object
- Maintain compatibility with external JSON Schema documents

### 4. Advanced Reference Features
- Dynamic reference resolution for recursive schemas
- Anchor-based fragment resolution
- Cross-document schema composition
- Mixed OpenAPI/JSON Schema document handling

### 5. Backward Compatibility
- Maintain compatibility with OpenAPI 3.0 references
- Handle migration scenarios from older versions
- Support legacy reference patterns

### 6. Performance and Security
- Efficient caching of resolved schemas with $id tracking
- Secure handling of external schema references
- Prevention of schema injection attacks
- Timeout handling for external schema resolution

### 7. Error Handling
- Invalid $id or $anchor values
- Conflicting schema dialects
- Dynamic reference resolution failures
- Missing schema dependencies
