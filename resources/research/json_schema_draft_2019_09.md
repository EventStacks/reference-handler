Original documentation: https://json-schema.org/draft/2019-09/json-schema-core

## JSON Schema: A Media Type for Describing JSON Documents

**Authors**: Austin Wright (Ed.), Henry Andrews (Ed.), Ben Hutton (Ed.), Greg Dennis  
**Status**: Internet-Draft (draft-handrews-json-schema-02)  
**Date**: September 17, 2019  
**Expires**: March 20, 2020

**Media Types**:
- `application/schema+json` - JSON Schema documents
- `application/schema-instance+json` - JSON documents validated by schemas

## 8. The JSON Schema Core Vocabulary

Keywords declared in this section, which all begin with "$", make up the JSON Schema Core vocabulary. These keywords are either required to process any schema or meta-schema, including those split across multiple documents, or exist to reserve keywords for purposes that require guaranteed interoperability.

### Core Vocabulary Requirements

- **Mandatory Status**: The Core vocabulary MUST be considered mandatory at all times
- **Bootstrap Function**: Required to bootstrap the processing of further vocabularies
- **Meta-schema Declaration**: Meta-schemas using "$vocabulary" MUST explicitly list Core vocabulary with value `true`
- **Error Handling**: Implementations SHOULD detect and raise errors for invalid Core vocabulary declarations

**Current URIs**:
- Core vocabulary: `https://json-schema.org/draft/2019-09/vocab/core`
- Core meta-schema: `https://json-schema.org/draft/2019-09/meta/core`

**Keyword Namespace**: While "$" prefix is not formally reserved for Core vocabulary, it is RECOMMENDED that extension keywords begin with a character other than "$" to avoid future collisions.

## 8.1. Meta-Schemas and Vocabularies

Two concepts, **meta-schemas** and **vocabularies**, are used to inform an implementation how to interpret a schema. Every schema has a meta-schema, which can be declared using the "$schema" keyword.

### Meta-Schema Dual Purpose

1. **Declaring the vocabularies in use**
   - The "$vocabulary" keyword declares which vocabularies are available for schemas
   - Vocabularies define keyword semantics and general syntax

2. **Describing valid schema syntax**
   - Schema MUST successfully validate against its meta-schema
   - Constrains the syntax of available keywords
   - Syntax should be compatible with declared vocabularies

### Meta-Schema Design Principles

- **Separation from Vocabularies**: Allows vocabularies to be combined in different ways
- **Additional Constraints**: Meta-schema authors can impose extra restrictions
- **Flexibility over Simplicity**: Advanced usage emphasizes flexibility
- **Vocabulary Independence**: Each vocabulary typically has its own meta-schema

### 8.1.1. The "$schema" Keyword

The "$schema" keyword serves dual purposes:
1. **JSON Schema feature set identifier**
2. **Resource identifier** for the meta-schema itself

#### Requirements

| Aspect | Requirement |
|--------|-------------|
| **Value Format** | MUST be a normalized URI (containing a scheme) |
| **Schema Validation** | Current schema MUST be valid against the meta-schema |
| **Resource Media Type** | Retrievable resource SHOULD be `application/schema+json` |
| **Placement** | SHOULD be used in resource root schema, MUST NOT appear in subschemas |
| **Multiple Resources** | All schema resources in same document SHOULD have same "$schema" value |

#### Behavior Notes

- **Missing from Root**: Results in implementation-defined behavior
- **Differing Values**: Implementation-defined behavior when multiple resources have different "$schema" values
- **Values Defined**: Property values defined in this and other specifications

8.1.2. The "$vocabulary" Keyword

The "$vocabulary" keyword is used in meta-schemas to identify the vocabularies available for use in schemas described by that meta-schema. It is also used to indicate whether each vocabulary is required or optional, in the sense that an implementation MUST understand the required vocabularies in order to successfully process the schema.

The value of this keyword MUST be an object. The property names in the object MUST be URIs (containing a scheme) and this URI MUST be normalized. Each URI that appears as a property name identifies a specific set of keywords and their semantics.

The URI MAY be a URL, but the nature of the retrievable resource is currently undefined, and reserved for future use. Vocabulary authors MAY use the URL of the vocabulary specification, in a human-readable media type such as text/html or text/plain, as the vocabulary URI. [CREF4]

The values of the object properties MUST be booleans. If the value is true, then implementations that do not recognize the vocabulary MUST refuse to process any schemas that declare this meta-schema with "$schema". If the value is false, implementations that do not recognize the vocabulary SHOULD proceed with processing such schemas.

Per 6.5, unrecognized keywords SHOULD be ignored. This remains the case for keywords defined by unrecognized vocabularies. It is not currently possible to distinguish between unrecognized keywords that are defined in vocabularies from those that are not part of any vocabulary.

The "$vocabulary" keyword SHOULD be used in the root schema of any schema document intended for use as a meta-schema. It MUST NOT appear in subschemas.

The "$vocabulary" keyword MUST be ignored in schema documents that are not being processed as a meta-schema. This allows validating a meta-schema M against its own meta-schema M' without requiring the validator to understand the vocabularies declared by M.

8.1.2.1. Default vocabularies

If "$vocabulary" is absent, an implementation MAY determine behavior based on the meta-schema if it is recognized from the URI value of the referring schema's "$schema" keyword. This is how behavior (such as Hyper-Schema usage) has been recognized prior to the existence of vocabularies.

If the meta-schema, as referenced by the schema, is not recognized, or is missing, then the behavior is implementation-defined. If the implementation proceeds with processing the schema, it MUST assume the use of the core vocabulary. If the implementation is built for a specific purpose, then it SHOULD assume the use of all of the most relevant vocabularies for that purpose.

For example, an implementation that is a validator SHOULD assume the use of all vocabularies in this specification and the companion Validation specification.

8.1.2.2. Non-inheritability of vocabularies

Note that the processing restrictions on "$vocabulary" mean that meta-schemas that reference other meta-schemas using "$ref" or similar keywords do not automatically inherit the vocabulary declarations of those other meta-schemas. All such declarations must be repeated in the root of each schema document intended for use as a meta-schema. This is demonstrated in the example meta-schema. [CREF5]

8.1.3. Updates to Meta-Schema and Vocabulary URIs

Updated vocabulary and meta-schema URIs MAY be published between specification drafts in order to correct errors. Implementations SHOULD consider URIs dated after this specification draft and before the next to indicate the same syntax and semantics as those listed here.

8.1.4. Detecting a Meta-Schema

Implementations MUST recognize a schema as a meta-schema if it is being examined because it was identified as such by another schema's "$schema" keyword. This means that a single schema document might sometimes be considered a regular schema, and other times be considered a meta-schema.

In the case of examining a schema which is its own meta-schema, when an implementation begins processing it as a regular schema, it is processed under those rules. However, when loaded a second time as a result of checking its own "$schema" value, it is treated as a meta-schema. So the same document is processed both ways in the course of one session.

Implementations MAY allow a schema to be explicitly passed as a meta-schema, for implementation-specific purposes, such as pre-loading a commonly used meta-schema and checking its vocabulary support requirements up front. Meta-schema authors MUST NOT expect such features to be interoperable across implementations.

## 8.2. Base URI, Anchors, and Dereferencing

To differentiate between schemas in a vast ecosystem, schemas are identified by URI, and can embed references to other schemas by specifying their URI.

Several keywords can accept a relative URI-reference, or a value used to construct a relative URI-reference. For these keywords, it is necessary to establish a base URI in order to resolve the reference.

### 8.2.1. Initial Base URI

**RFC3986 Section 5.1** defines how to determine the default base URI of a document.

#### Base URI Sources (in precedence order)

1. **Explicit Base URI**: `$id` keyword (embedded in content)
2. **Document Source**: RFC 3986 section 5 determination
3. **Implementation Default**: RFC 3986 Section 5.1.4 fallback

#### Base URI Resolution Rules

| Scenario | Base URI Source | Notes |
|----------|----------------|-------|
| **With $id** | `$id` keyword value | Highest precedence |
| **Without $id** | Document retrieval URI | Network, filesystem, etc. |
| **Unknown Source** | Implementation-specific default | SHOULD be documented |
| **Root Schema** | Document base URI | Unless `$id` present |

**Important**: The initial base URI is the URI at which the schema was found, whether network location, local filesystem, or any other URI-identifiable source.

### 8.2.2. The "$id" Keyword

The "$id" keyword identifies a schema resource with its canonical URI.

#### Key Properties

- **Identifier, not Locator**: URI is an identifier, not necessarily a network locator
- **Network Addressability**: Schema need not be downloadable from its canonical URI
- **Canonical URI**: Establishes the authoritative identifier for the schema resource

#### Value Requirements

| Requirement | Description |
|-------------|-------------|
| **Type** | MUST be a string |
| **Format** | MUST represent a valid URI-reference |
| **Normalization** | SHOULD be normalized |
| **Resolution** | MUST resolve to absolute-URI (without fragment) |
| **Fragment Restriction** | MUST NOT contain non-empty fragment, SHOULD NOT contain empty fragment |

#### Base URI Function

- **Embedded Base URI**: Serves as base URI for relative URI-references within the schema resource
- **RFC 3986 Compliance**: Per section 5.1.1 regarding base URIs embedded in content
- **Subschema Resources**: Presence in subschema indicates distinct schema resource within document

#### Subschema Resolution

| Scenario | Base URI Source |
|----------|----------------|
| **Relative $id in Subschema** | Parent schema resource URI |
| **No Parent $id** | Entire document base URI |
| **Nested Resources** | Nearest parent with $id |

### 8.2.3. Defining Location-Independent Identifiers with "$anchor"

The "$anchor" keyword allows creating plain name fragments that are not tied to structural location, enabling schema relocation without updating JSON Pointer references.

#### Anchor Requirements

| Aspect | Requirement |
|--------|-------------|
| **Purpose** | Create location-independent identifiers |
| **Type** | MUST be a string |
| **Format** | MUST start with letter ([A-Za-z]), followed by letters, digits, hyphens, underscores, colons, or periods |
| **Base URI** | Determined by nearest "$id" keyword |
| **Uniqueness** | Same value allowed if different base URIs, undefined behavior if same base URI |

#### Anchor Examples

```json
{
  "$id": "https://example.com/schemas/person",
  "$anchor": "person",
  "type": "object",
  "properties": {
    "name": { "type": "string" }
  }
}
```

Reference: `https://example.com/schemas/person#person`

8.2.2.1. Identifying the root schema

The root schema of a JSON Schema document SHOULD contain an "$id" keyword with an absolute-URI (containing a scheme, but no fragment).

8.2.2.2. JSON Pointer fragments and embedded schema resources

Since JSON Pointer URI fragments are constructed based on the structure of the schema document, an embedded schema resource and its subschemas can be identified by JSON Pointer fragments relative to either its own canonical URI, or relative to the containing resource's URI.

Conceptually, a set of linked schema resources should behave identically whether each resource is a separate document connected with schema references, or is structured as a single document with one or more schema resources embedded as subschemas.

Since URIs involving JSON Pointer fragments relative to the parent schema resource's URI cease to be valid when the embedded schema is moved to a separate document and referenced, applications and schemas SHOULD NOT use such URIs to identify embedded schema resources or locations within them.

Consider the following schema document that contains another schema resource embedded within it:


{
  "$id": "https://example.com/foo",
  "items": {
    "$id": "https://example.com/bar",
    "additionalProperties": { }
  }
}

                            
The URI "https://example.com/foo#/items/additionalProperties" points to the schema of the "additionalProperties" keyword in the embedded resource. The canonical URI of that schema, however, is "https://example.com/bar#/additionalProperties".

Now consider the following two schema resources linked by reference using a URI value for "$ref":


{
  "$id": "https://example.com/foo",
  "items": {
    "$ref": "bar"
  }
}

{
  "$id": "https://example.com/bar",
  "additionalProperties": { }
}

                            
Here we see that the canonical URI for that "additionalProperties" subschema is still valid, while the non-canonical URI with the fragment beginning with "#/items/$ref" now resolves to nothing.

Note also that "https://example.com/foo#/items" is valid in both arrangments, but resolves to a different value. This URI ends up functioning similarly to a retrieval URI for a resource. While valid, examining the resolved value and either using the "$id" (if the value is a subschema), or resolving the reference and using the "$id" of the reference target, is preferable.

An implementation MAY choose not to support addressing schemas by non-canonical URIs. As such, it is RECOMENDED that schema authors only use canonical URIs, as using non-canonical URIs may reduce schema interoperability. [CREF7]

Further examples of such non-canonical URIs, as well as the appropriate canonical URIs to use instead, are provided in appendix A.

8.2.3. Defining location-independent identifiers with "$anchor"

Using JSON Pointer fragments requires knowledge of the structure of the schema. When writing schema documents with the intention to provide re-usable schemas, it may be preferable to use a plain name fragment that is not tied to any particular structural location. This allows a subschema to be relocated without requiring JSON Pointer references to be updated.

The "$anchor" keyword is used to specify such a fragment. It is an identifier keyword that can only be used to create plain name fragments.

If present, the value of this keyword MUST be a string, which MUST start with a letter ([A-Za-z]), followed by any number of letters, digits ([0-9]), hyphens ("-"), underscores ("_"), colons (":"), or periods ("."). [CREF8]

The base URI to which the resulting fragment is appended is determined by the "$id" keyword as explained in the previous section. Two "$anchor" keywords in the same schema document MAY have the same value if they apply to different base URIs, as the resulting full URIs will be distinct. However, the effect of two "$anchor" keywords with the same value and the same base URI is undefined. Implementations MAY raise an error if such usage is detected.

### 8.2.4. Schema References

Several keywords can be used to reference a schema which is to be applied to the current instance location:

- **"$ref"**: Applicator for static schema references
- **"$recursiveRef"**: Applicator for dynamic recursive references  
- **"$recursiveAnchor"**: Identifier controlling recursive reference base URI resolution

#### Reference Characteristics

| Aspect | Description |
|--------|-------------|
| **URI References** | Allow externalization and division across multiple files |
| **Recursive Validation** | Enable validation of recursive structures through self-reference |
| **Identifier vs Locator** | Resolved URI is identifier, not necessarily network locator |
| **Network Operations** | Implementations SHOULD NOT assume automatic network operations |

### 8.2.4.1. Direct References with "$ref"

The "$ref" keyword is an applicator that references a statically identified schema. Its results are the results of the referenced schema.

#### $ref Requirements

| Requirement | Description |
|-------------|-------------|
| **Type** | MUST be a string |
| **Format** | MUST be a URI-Reference |
| **Resolution** | Resolved against current URI base |
| **Result** | Produces URI of schema to apply |
| **Behavior** | Results are the results of referenced schema |

#### $ref Examples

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

#### External Reference

```json
{
  "type": "object",
  "properties": {
    "person": { "$ref": "person.json#/definitions/person" }
  }
}
```

8.2.4.2. Recursive References with "$recursiveRef" and "$recursiveAnchor"

The "$recursiveRef" and "$recursiveAnchor" keywords are used to construct extensible recursive schemas. A recursive schema is one that has a reference to its own root, identified by the empty fragment URI reference ("#").

Simply stated, a "$recursiveRef" behaves identically to "$ref", except when its target schema contains "$recursiveAnchor" with a value of true. In that case, the dynamic scope is examined to determine a new base URI, and the URI-reference in "$recursiveRef" is re-evaluated against that base URI. Unlike base URI changes with "$id", changes with "$recursiveAnchor" are calculated each time a "$recursiveRef" is resolved, and do not impact any other keywords.

For an example using these keyword, see appendix C. [CREF10]

8.2.4.2.1. Dynamically recursive references with "$recursiveRef"

The value of the "$recursiveRef" property MUST be a string which is a URI-reference. It is a by-reference applicator that uses a dynamically calculated base URI to resolve its value.

The behavior of this keyword is defined only for the value "#". Implementations MAY choose to consider other values to be errors. [CREF11]

The value of "$recursiveRef" is initially resolved against the current base URI, in the same manner as for "$ref".

The schema identified by the resulting URI is examined for the presence of "$recursiveAnchor", and a new base URI is calculated as described for that keyword in the following section.

Finally, the value of "$recursiveRef" is resolved against the new base URI determined according to "$recursiveAnchor" producing the final resolved reference URI.

Note that in the absence of "$recursiveAnchor" (and in some cases when it is present), "$recursiveRef"'s behavior is identical to that of "$ref".

As with "$ref", the results of this keyword are the results of the referenced schema.

8.2.4.2.2. Enabling Recursion with "$recursiveAnchor"

The value of the "$recursiveAnchor" property MUST be a boolean.

"$recursiveAnchor" is used to dynamically identify a base URI at runtime for "$recursiveRef" by marking where such a calculation can start, and where it stops. This keyword MUST NOT affect the base URI of other keywords, unless they are explicitly defined to rely on it.

If set to true, then when the containing schema object is used as a target of "$recursiveRef", a new base URI is determined by examining the dynamic scope for the outermost schema that also contains "$recursiveAnchor" with a value of true. The base URI of that schema is then used as the dynamic base URI.

If no such schema exists, then the base URI is unchanged.

If this keyword is set to false, the base URI is unchanged.

Omitting this keyword has the same behavior as a value of false.

8.2.4.3. Guarding Against Infinite Recursion

A schema MUST NOT be run into an infinite loop against an instance. For example, if two schemas "#alice" and "#bob" both have an "allOf" property that refers to the other, a naive validator might get stuck in an infinite recursive loop trying to validate the instance. Schemas SHOULD NOT make use of infinite recursive nesting like this; the behavior is undefined.

8.2.4.4. References to Possible Non-Schemas

Subschema objects (or booleans) are recognized by their use with known applicator keywords or with location-reserving keywords such as "$defs" that take one or more subschemas as a value. These keywords may be "$defs" and the standard applicators from this document, or extension keywords from a known vocabulary, or implementation-specific custom keywords.

Multi-level structures of unknown keywords are capable of introducing nested subschemas, which would be subject to the processing rules for "$id". Therefore, having a reference target in such an unrecognized structure cannot be reliably implemented, and the resulting behavior is undefined. Similarly, a reference target under a known keyword, for which the value is known not to be a schema, results in undefined behavior in order to avoid burdening implementations with the need to detect such targets. [CREF12]

Note that single-level custom keywords with identical syntax and semantics to "$defs" do not allow for any intervening "$id" keywords, and therefore will behave correctly under implementations that attempt to use any reference target as a schema. However, this behavior is implementation-specific and MUST NOT be relied upon for interoperability.

8.2.4.5. Loading a referenced schema

The use of URIs to identify remote schemas does not necessarily mean anything is downloaded, but instead JSON Schema implementations SHOULD understand ahead of time which schemas they will be using, and the URIs that identify them.

When schemas are downloaded, for example by a generic user-agent that doesn't know until runtime which schemas to download, see Usage for Hypermedia.

Implementations SHOULD be able to associate arbitrary URIs with an arbitrary schema and/or automatically associate a schema's "$id"-given URI, depending on the trust that the validator has in the schema. Such URIs and schemas can be supplied to an implementation prior to processing instances, or may be noted within a schema document as it is processed, producing associations as shown in appendix A.

A schema MAY (and likely will) have multiple URIs, but there is no way for a URI to identify more than one schema. When multiple schemas try to identify as the same URI, validators SHOULD raise an error condition.

8.2.4.6. Dereferencing

Schemas can be identified by any URI that has been given to them, including a JSON Pointer or their URI given directly by "$id". In all cases, dereferencing a "$ref" reference involves first resolving its value as a URI reference against the current base URI per RFC 3986.

If the resulting URI identifies a schema within the current document, or within another schema document that has been made available to the implementation, then that schema SHOULD be used automatically.

For example, consider this schema:


{
    "$id": "https://example.net/root.json",
    "items": {
        "type": "array",
        "items": { "$ref": "#item" }
    },
    "$defs": {
        "single": {
            "$anchor": "item",
            "type": "object",
            "additionalProperties": { "$ref": "other.json" }
        }
    }
}

                            
When an implementation encounters the <#/$defs/single> schema, it resolves the "$id" URI reference against the current base URI to form <https://example.net/root.json#item>.

When an implementation then looks inside the <#/items> schema, it encounters the <#item> reference, and resolves this to <https://example.net/root.json#item>, which it has seen defined in this same document and can therefore use automatically.

When an implementation encounters the reference to "other.json", it resolves this to <https://example.net/other.json>, which is not defined in this document. If a schema with that identifier has otherwise been supplied to the implementation, it can also be used automatically. [CREF13]

8.2.5. Schema Re-Use With "$defs"

The "$defs" keyword reserves a location for schema authors to inline re-usable JSON Schemas into a more general schema. The keyword does not directly affect the validation result.

This keyword's value MUST be an object. Each member value of this object MUST be a valid JSON Schema.


{
    "type": "array",
    "items": { "$ref": "#/$defs/positiveInteger" },
    "$defs": {
        "positiveInteger": {
            "type": "integer",
            "exclusiveMinimum": 0
        }
    }
}

                            
As an example, here is a schema describing an array of positive integers, where the positive integer constraint is a subschema in "$defs":

## Key Implementation Considerations for Reference Handlers

### 1. **Base URI Resolution Strategy**
- Implement RFC3986 Section 5.1 base URI determination
- Support embedded base URIs via `$id` keyword
- Handle subschema base URI inheritance
- Provide implementation-specific default base URI fallback

### 2. **Reference Resolution**
- Support static references via `$ref`
- Implement recursive references via `$recursiveRef` and `$recursiveAnchor`
- Handle both internal (fragment) and external (cross-document) references
- Resolve URI-references against appropriate base URIs

### 3. **Anchor Management**
- Support location-independent identifiers via `$anchor`
- Validate anchor name format requirements
- Handle anchor uniqueness within base URI scope
- Prevent conflicts between anchors with same base URI

### 4. **Schema Resource Identification**
- Track schema resources via `$id` keywords
- Support embedded schema resources within documents
- Maintain canonical vs non-canonical URI distinctions
- Handle multiple schema resources in single document

### 5. **Vocabulary and Meta-Schema Support**
- Implement `$schema` keyword validation
- Support `$vocabulary` declarations in meta-schemas
- Handle required vs optional vocabulary semantics
- Validate schemas against their declared meta-schemas

### 6. **Cross-Document Composition**
- Support schema externalization across multiple files
- Handle schema loading and caching
- Implement proper URI resolution for external references
- Maintain schema associations and mappings

### 7. **Recursive Schema Handling**
- Detect and prevent infinite recursion loops
- Implement dynamic base URI calculation for recursive references
- Support extensible recursive schema patterns
- Handle `$recursiveAnchor` scope determination

### 8. **Error Handling and Security**
- Validate URI syntax and format requirements
- Handle circular reference detection
- Implement security considerations for external schema loading
- Provide meaningful error messages for resolution failures

### 9. **Performance Optimization**
- Cache resolved schemas and URI mappings
- Optimize JSON Pointer resolution
- Support lazy loading of external schemas
- Minimize redundant URI resolution operations

### 10. **Compatibility and Interoperability**
- Support Draft 2019-09 specific features
- Handle implementation-defined behaviors consistently  
- Maintain compatibility with earlier draft versions where possible
- Document any implementation-specific extensions or limitations

## Critical Differences from Other Versions

| Feature | Draft 2019-09 | Notes |
|---------|---------------|-------|
| **$recursiveRef/$recursiveAnchor** | Present | Removed in Draft 2020-12, replaced with $dynamicRef/$dynamicAnchor |
| **$defs** | Present | Moved from definitions, consistent with later drafts |
| **$anchor** | Present | Location-independent identifiers |
| **$vocabulary** | Present | Meta-schema vocabulary declarations |
| **Applicator Keywords** | Separate vocabulary | Including unevaluatedProperties, unevaluatedItems |
| **Adjacent Keywords with $ref** | Allowed | Behavior defined via annotation/assertion model |

This document provides the foundation for implementing JSON Schema Draft 2019-09 reference resolution in a reference handler library, with particular attention to the unique recursive reference mechanism and the vocabulary system introduced in this draft.