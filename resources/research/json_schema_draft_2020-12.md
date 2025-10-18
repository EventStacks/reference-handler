Original documentation: https://json-schema.org/draft/2020-12/json-schema-core

## JSON Schema: A Media Type for Describing JSON Documents (Draft 2020-12)

**Status**: Latest stable specification  
**Key Innovation**: Dynamic references with `$dynamicRef`/`$dynamicAnchor` replacing Draft 2019-09's recursive references

**Media Types**:
- `application/schema+json` - JSON Schema documents
- `application/schema-instance+json` - JSON documents validated by schemas

## 8.2. Base URI, Anchors, and Dereferencing

To differentiate between schemas in a vast ecosystem, schemas are identified by URI (RFC3986), and can embed references to other schemas by specifying their URI.

Several keywords can accept a relative URI-reference (RFC3986), or a value used to construct a relative URI-reference. For these keywords, it is necessary to establish a base URI in order to resolve the reference.

### 8.2.1. The "$id" Keyword

The "$id" keyword identifies a schema resource with its canonical (RFC6596) URI.

#### Key Properties

- **Identifier, not Locator**: URI is an identifier, not necessarily a network locator
- **Network Addressability**: Schema need not be downloadable from its canonical URI
- **Canonical URI**: Establishes the authoritative identifier for the schema resource

#### Value Requirements

| Requirement | Description |
|-------------|-------------|
| **Type** | MUST be a string |
| **Format** | MUST represent a valid URI-reference (RFC3986) |
| **Normalization** | SHOULD be normalized |
| **Resolution** | MUST resolve to absolute-URI (without fragment) OR URI with empty fragment |
| **Fragment Restriction** | MUST NOT contain non-empty fragment, SHOULD NOT contain empty fragment |

#### Fragment Handling (Important)

- **Empty Fragment**: NOT RECOMMENDED, retained for backwards compatibility only
- **Media Type Equivalence**: `application/schema+json` defines empty fragment = no fragment
- **RFC 3986 Note**: This equivalence is NOT part of RFC 3986 normalization
- **Canonical Form**: Absolute-URI form MUST be considered canonical
- **Future Changes**: Future draft may forbid even empty fragments

#### Base URI Function

- **Embedded Base URI**: Serves as base URI for relative URI-references within schema resource
- **RFC 3986 Compliance**: Per section 5.1.1 regarding base URIs embedded in content
- **Subschema Resources**: Presence in subschema indicates distinct schema resource within document

#### Subschema Resolution

| Scenario | Base URI Source |
|----------|----------------|
| **Relative $id in Subschema** | Parent schema resource URI (RFC 3986 section 5.1.2) |
| **No Parent $id** | Entire document base URI (Section 9.1.1) |
| **Nested Resources** | Nearest parent with $id |

8.2.1.1. Identifying the root schema

The root schema of a JSON Schema document SHOULD contain an "$id" keyword with an absolute-URI [RFC3986] (containing a scheme, but no fragment).

### 8.2.2. Defining Location-Independent Identifiers

Using JSON Pointer fragments requires knowledge of the structure of the schema. When writing schema documents with the intention to provide re-usable schemas, it may be preferable to use a plain name fragment that is not tied to any particular structural location. This allows a subschema to be relocated without requiring JSON Pointer references to be updated.

#### Anchor Keywords

The **"$anchor"** and **"$dynamicAnchor"** keywords are used to specify such fragments. They are identifier keywords that can only be used to create plain name fragments, rather than absolute URIs as seen with "$id".

#### Base URI Determination

The base URI to which the resulting fragment is appended is the canonical URI of the schema resource containing the "$anchor" or "$dynamicAnchor" in question. This is either:
1. The nearest "$id" in the same or parent schema object, or  
2. The base URI for the document as determined according to RFC 3986

#### $anchor vs $dynamicAnchor

| Keyword | Purpose | Recommendation |
|---------|---------|----------------|
| **$anchor** | Normal fragment behavior | RECOMMENDED for plain name fragments |
| **$dynamicAnchor** | Extension point for $dynamicRef | Use only when clear need exists |

**$dynamicAnchor** indicates that the fragment is an extension point when used with the "$dynamicRef" keyword. This low-level, advanced feature makes it easier to extend recursive schemas such as the meta-schemas, without imposing any particular semantics on that extension.

#### Value Requirements

| Requirement | Description |
|-------------|-------------|
| **Type** | MUST be a string |
| **Format** | MUST start with letter ([A-Za-z]) or underscore ("_") |
| **Continuation** | Followed by letters, digits ([0-9]), hyphens ("-"), underscores ("_"), periods (".") |
| **Standard** | Matches US-ASCII part of XML's NCName production |
| **Fragment Note** | Anchor string does NOT include "#" character |
| **URI Formation** | `"$anchor": "foo"` becomes fragment `"#foo"` in URI |

#### Uniqueness and Conflicts

- **Undefined Behavior**: Same fragment name multiple times within same resource
- **Combination Rule**: Applies to any combination of "$anchor" and/or "$dynamicAnchor"
- **Implementation Option**: MAY raise an error if duplicate usage detected

#### Examples

```json
{
  "$id": "https://example.com/schemas/person",
  "$anchor": "person",
  "type": "object",
  "properties": {
    "name": { "type": "string" },
    "address": {
      "$anchor": "address",
      "type": "object",
      "properties": {
        "street": { "type": "string" }
      }
    }
  }
}
```

References:
- `https://example.com/schemas/person#person`
- `https://example.com/schemas/person#address`

### 8.2.3. Schema References

Several keywords can be used to reference a schema which is to be applied to the current instance location:

- **"$ref"**: Applicator for static schema references
- **"$dynamicRef"**: Applicator for dynamic schema references (runtime resolution)

#### Reference Characteristics

| Aspect | Description |
|--------|-------------|
| **URI References** | Allow externalization and division across multiple files |
| **Recursive Validation** | Enable validation of recursive structures through self-reference |
| **Identifier vs Locator** | Resolved URI is identifier, not necessarily network locator |
| **Network Operations** | Implementations SHOULD NOT assume automatic network operations |

### 8.2.3.1. Direct References with "$ref"

The "$ref" keyword is an applicator that references a statically identified schema. Its results are the results of the referenced schema.

**Key Innovation**: Other keywords can appear alongside "$ref" in the same schema object (unlike some earlier drafts).

#### $ref Requirements

| Requirement | Description |
|-------------|-------------|
| **Type** | MUST be a string |
| **Format** | MUST be a URI-Reference |
| **Resolution** | Resolved against current URI base |
| **Timing** | Resolution safe to perform on schema load |
| **Static Nature** | Instance evaluation cannot change how reference resolves |
| **Result** | Results are the results of referenced schema |

#### $ref Examples

```json
{
  "type": "object",
  "properties": {
    "billing_address": { "$ref": "#/$defs/address" },
    "shipping_address": { "$ref": "#/$defs/address" }
  },
  "$defs": {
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

#### Adjacent Keywords with $ref

```json
{
  "type": "object",
  "$ref": "#/$defs/person",
  "unevaluatedProperties": false
}
```

### 8.2.3.2. Dynamic References with "$dynamicRef"

**Major Innovation**: The "$dynamicRef" keyword allows for deferring full resolution until runtime, resolved each time it is encountered while evaluating an instance.

#### Dynamic Reference Mechanism

**Cooperative Extension**: Together with "$dynamicAnchor", "$dynamicRef" implements a cooperative extension mechanism primarily useful with recursive schemas.

| Component | Purpose |
|-----------|---------|
| **$dynamicAnchor** | Defines extension point and extension target |
| **$dynamicRef** | References extension point with runtime resolution |
| **Dynamic Scope** | Determines runtime resolution behavior |

#### $dynamicRef Requirements

| Requirement | Description |
|-------------|-------------|
| **Type** | MUST be a string |
| **Format** | MUST be a URI-Reference |
| **Initial Resolution** | Resolved against current URI base (safe on schema load) |
| **Runtime Resolution** | Deferred until instance evaluation |
| **Dynamic Behavior** | Only when fragment created by "$dynamicAnchor" |

#### Dynamic Resolution Algorithm

1. **Initial Resolution**: Resolve URI-Reference against current base URI
2. **Fragment Check**: If resulting URI includes fragment created by "$dynamicAnchor"
3. **Dynamic Scope Search**: Find outermost schema resource in dynamic scope with identically named "$dynamicAnchor" fragment  
4. **URI Replacement**: Replace initial URI with URI of found schema resource
5. **Fallback**: If no dynamic anchor found, behaves identically to "$ref"

#### Dynamic Reference Example

```json
{
  "$id": "https://example.com/meta-schema",
  "$dynamicAnchor": "meta",
  "type": "object",
  "properties": {
    "properties": {
      "additionalProperties": { "$dynamicRef": "#meta" }
    }
  }
}
```

This enables extending meta-schemas without requiring structural changes to the base schema. 

8.2.4. Schema Re-Use With "$defs"

The "$defs" keyword reserves a location for schema authors to inline re-usable JSON Schemas into a more general schema. The keyword does not directly affect the validation result.

This keyword's value MUST be an object. Each member value of this object MUST be a valid JSON Schema.

As an example, here is a schema describing an array of positive integers, where the positive integer constraint is a subschema in "$defs":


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

9. Loading and Processing Schemas

9.1. Loading a Schema

9.1.1. Initial Base URI

RFC3986 Section 5.1 [RFC3986] defines how to determine the default base URI of a document.

Informatively, the initial base URI of a schema is the URI at which it was found, whether that was a network location, a local filesystem, or any other situation identifiable by a URI of any known scheme.

If a schema document defines no explicit base URI with "$id" (embedded in content), the base URI is that determined per RFC 3986 section 5 [RFC3986].

If no source is known, or no URI scheme is known for the source, a suitable implementation-specific default URI MAY be used as described in RFC 3986 Section 5.1.4 [RFC3986]. It is RECOMMENDED that implementations document any default base URI that they assume.

If a schema object is embedded in a document of another media type, then the initial base URI is determined according to the rules of that media type.

Unless the "$id" keyword described in an earlier section is present in the root schema, this base URI SHOULD be considered the canonical URI of the schema document's root schema resource.

9.1.2. Loading a referenced schema

The use of URIs to identify remote schemas does not necessarily mean anything is downloaded, but instead JSON Schema implementations SHOULD understand ahead of time which schemas they will be using, and the URIs that identify them.

When schemas are downloaded, for example by a generic user-agent that does not know until runtime which schemas to download, see Usage for Hypermedia (Section 9.5.1).

Implementations SHOULD be able to associate arbitrary URIs with an arbitrary schema and/or automatically associate a schema's "$id"-given URI, depending on the trust that the validator has in the schema. Such URIs and schemas can be supplied to an implementation prior to processing instances, or may be noted within a schema document as it is processed, producing associations as shown in appendix A.

A schema MAY (and likely will) have multiple URIs, but there is no way for a URI to identify more than one schema. When multiple schemas try to identify as the same URI, validators SHOULD raise an error condition.

9.1.3. Detecting a Meta-Schema

Implementations MUST recognize a schema as a meta-schema if it is being examined because it was identified as such by another schema's "$schema" keyword. This means that a single schema document might sometimes be considered a regular schema, and other times be considered a meta-schema.

In the case of examining a schema which is its own meta-schema, when an implementation begins processing it as a regular schema, it is processed under those rules. However, when loaded a second time as a result of checking its own "$schema" value, it is treated as a meta-schema. So the same document is processed both ways in the course of one session.

Implementations MAY allow a schema to be explicitly passed as a meta-schema, for implementation-specific purposes, such as pre-loading a commonly used meta-schema and checking its vocabulary support requirements up front. Meta-schema authors MUST NOT expect such features to be interoperable across implementations.

9.2. Dereferencing

Schemas can be identified by any URI that has been given to them, including a JSON Pointer or their URI given directly by "$id". In all cases, dereferencing a "$ref" reference involves first resolving its value as a URI reference against the current base URI per RFC 3986 [RFC3986].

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

When an implementation encounters the <#/$defs/single> schema, it resolves the "$anchor" value as a fragment name against the current base URI to form <https://example.net/root.json#item>.

When an implementation then looks inside the <#/items> schema, it encounters the <#item> reference, and resolves this to <https://example.net/root.json#item>, which it has seen defined in this same document and can therefore use automatically.

When an implementation encounters the reference to "other.json", it resolves this to <https://example.net/other.json>, which is not defined in this document. If a schema with that identifier has otherwise been supplied to the implementation, it can also be used automatically. What should implementations do when the referenced schema is not known? Are there circumstances in which automatic network dereferencing is allowed? A same origin policy? A user-configurable option? In the case of an evolving API described by Hyper-Schema, it is expected that new schemas will be added to the system dynamically, so placing an absolute requirement of pre-loading schema documents is not feasible. 

9.2.1. JSON Pointer fragments and embedded schema resources

Since JSON Pointer URI fragments are constructed based on the structure of the schema document, an embedded schema resource and its subschemas can be identified by JSON Pointer fragments relative to either its own canonical URI, or relative to any containing resource's URI.

Conceptually, a set of linked schema resources should behave identically whether each resource is a separate document connected with schema references (Section 8.2.3), or is structured as a single document with one or more schema resources embedded as subschemas.

Since URIs involving JSON Pointer fragments relative to the parent schema resource's URI cease to be valid when the embedded schema is moved to a separate document and referenced, applications and schemas SHOULD NOT use such URIs to identify embedded schema resources or locations within them.

Consider the following schema document that contains another schema resource embedded within it:


{
    "$id": "https://example.com/foo",
    "items": {
        "$id": "https://example.com/bar",
        "additionalProperties": { }
    }
}

The URI "https://example.com/foo#/items" points to the "items" schema, which is an embedded resource. The canonical URI of that schema resource, however, is "https://example.com/bar".

For the "additionalProperties" schema within that embedded resource, the URI "https://example.com/foo#/items/additionalProperties" points to the correct object, but that object's URI relative to its resource's canonical URI is "https://example.com/bar#/additionalProperties".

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

Here we see that "https://example.com/bar#/additionalProperties", using a JSON Pointer fragment appended to the canonical URI of the "bar" schema resource, is still valid, while "https://example.com/foo#/items/additionalProperties", which relied on a JSON Pointer fragment appended to the canonical URI of the "foo" schema resource, no longer resolves to anything.

Note also that "https://example.com/foo#/items" is valid in both arrangements, but resolves to a different value. This URI ends up functioning similarly to a retrieval URI for a resource. While this URI is valid, it is more robust to use the "$id" of the embedded or referenced resource unless it is specifically desired to identify the object containing the "$ref" in the second (non-embedded) arrangement.

An implementation MAY choose not to support addressing schema resource contents by URIs using a base other than the resource's canonical URI, plus a JSON Pointer fragment relative to that base. Therefore, schema authors SHOULD NOT rely on such URIs, as using them may reduce interoperability. This is to avoid requiring implementations to keep track of a whole stack of possible base URIs and JSON Pointer fragments for each, given that all but one will be fragile if the schema resources are reorganized. Some have argued that this is easy so there is no point in forbidding it, while others have argued that it complicates schema identification and should be forbidden. Feedback on this topic is encouraged. After some discussion, we feel that we need to remove the use of "canonical" in favour of talking about JSON Pointers which reference across schema resource boundaries as undefined or even forbidden behavior (https://github.com/json-schema-org/json-schema-spec/issues/937, https://github.com/json-schema-org/json-schema-spec/issues/1183) 

Further examples of such non-canonical URI construction, as well as the appropriate canonical URI-based fragments to use instead, are provided in appendix A.

9.3. Compound Documents

A Compound Schema Document is defined as a JSON document (sometimes called a "bundled" schema) which has multiple embedded JSON Schema Resources bundled into the same document to ease transportation.

Each embedded Schema Resource MUST be treated as an individual Schema Resource, following standard schema loading and processing requirements, including determining vocabulary support.

9.3.1. Bundling

The bundling process for creating a Compound Schema Document is defined as taking references (such as "$ref") to an external Schema Resource and embedding the referenced Schema Resources within the referring document. Bundling SHOULD be done in such a way that all URIs (used for referencing) in the base document and any referenced/embedded documents do not require altering.

Each embedded JSON Schema Resource MUST identify itself with a URI using the "$id" keyword, and SHOULD make use of the "$schema" keyword to identify the dialect it is using, in the root of the schema resource. It is RECOMMENDED that the URI identifier value of "$id" be an Absolute URI.

When the Schema Resource referenced by a by-reference applicator is bundled, it is RECOMMENDED that the Schema Resource be located as a value of a "$defs" object at the containing schema's root. The key of the "$defs" for the now embedded Schema Resource MAY be the "$id" of the bundled schema or some other form of application defined unique identifier (such as a UUID). This key is not intended to be referenced in JSON Schema, but may be used by an application to aid the bundling process.

A Schema Resource MAY be embedded in a location other than "$defs" where the location is defined as a schema value.

A Bundled Schema Resource MUST NOT be bundled by replacing the schema object from which it was referenced, or by wrapping the Schema Resource in other applicator keywords.

In order to produce identical output, references in the containing schema document to the previously external Schema Resources MUST NOT be changed, and now resolve to a schema using the "$id" of an embedded Schema Resource. Such identical output includes validation evaluation and URIs or paths used in resulting annotations or errors.

While the bundling process will often be the main method for creating a Compound Schema Document, it is also possible and expected that some will be created by hand, potentially without individual Schema Resources existing on their own previously.

9.3.2. Differing and Default Dialects

When multiple schema resources are present in a single document, schema resources which do not define with which dialect they should be processed MUST be processed with the same dialect as the enclosing resource.

Since any schema that can be referenced can also be embedded, embedded schema resources MAY specify different processing dialects using the "$schema" values from their enclosing resource.

9.3.3. Validating

Given that a Compound Schema Document may have embedded resources which identify as using different dialects, these documents SHOULD NOT be validated by applying a meta-schema to the Compound Schema Document as an instance. It is RECOMMENDED that an alternate validation process be provided in order to validate Schema Documents. Each Schema Resource SHOULD be separately validated against its associated meta-schema. If you know a schema is what's being validated, you can identify if the schemas is a Compound Schema Document or not, by way of use of "$id", which identifies an embedded resource when used not at the document's root. 

A Compound Schema Document in which all embedded resources identify as using the same dialect, or in which "$schema" is omitted and therefore defaults to that of the enclosing resource, MAY be validated by applying the appropriate meta-schema.

9.4. Caveats

9.4.1. Guarding Against Infinite Recursion

A schema MUST NOT be run into an infinite loop against an instance. For example, if two schemas "#alice" and "#bob" both have an "allOf" property that refers to the other, a naive validator might get stuck in an infinite recursive loop trying to validate the instance. Schemas SHOULD NOT make use of infinite recursive nesting like this; the behavior is undefined.

9.4.2. References to Possible Non-Schemas

Subschema objects (or booleans) are recognized by their use with known applicator keywords or with location-reserving keywords such as "$defs" (Section 8.2.4) that take one or more subschemas as a value. These keywords may be "$defs" and the standard applicators from this document, or extension keywords from a known vocabulary, or implementation-specific custom keywords.

Multi-level structures of unknown keywords are capable of introducing nested subschemas, which would be subject to the processing rules for "$id". Therefore, having a reference target in such an unrecognized structure cannot be reliably implemented, and the resulting behavior is undefined. Similarly, a reference target under a known keyword, for which the value is known not to be a schema, results in undefined behavior in order to avoid burdening implementations with the need to detect such targets. These scenarios are analogous to fetching a schema over HTTP but receiving a response with a Content-Type other than application/schema+json. An implementation can certainly try to interpret it as a schema, but the origin server offered no guarantee that it actually is any such thing. Therefore, interpreting it as such has security implications and may produce unpredictable results. 

Note that single-level custom keywords with identical syntax and semantics to "$defs" do not allow for any intervening "$id" keywords, and therefore will behave correctly under implementations that attempt to use any reference target as a schema. However, this behavior is implementation-specific and MUST NOT be relied upon for interoperability.

9.5. Associating Instances and Schemas

9.5.1. Usage for Hypermedia

JSON has been adopted widely by HTTP servers for automated APIs and robots. This section describes how to enhance processing of JSON documents in a more RESTful manner when used with protocols that support media types and Web linking [RFC8288].

9.5.1.1. Linking to a Schema

It is RECOMMENDED that instances described by a schema provide a link to a downloadable JSON Schema using the link relation "describedby", as defined by Linked Data Protocol 1.0, section 8.1 [W3C.REC-ldp-20150226].

In HTTP, such links can be attached to any response using the Link header [RFC8288]. An example of such a header would be:


        Link: <https://example.com/my-hyper-schema>; rel="describedby"

9.5.1.2. Usage Over HTTP

When used for hypermedia systems over a network, HTTP [RFC7231] is frequently the protocol of choice for distributing schemas. Misbehaving clients can pose problems for server maintainers if they pull a schema over the network more frequently than necessary, when it's instead possible to cache a schema for a long period of time.

HTTP servers SHOULD set long-lived caching headers on JSON Schemas. HTTP clients SHOULD observe caching headers and not re-request documents within their freshness period. Distributed systems SHOULD make use of a shared cache and/or caching proxy.

Clients SHOULD set or prepend a User-Agent header specific to the JSON Schema implementation or software product. Since symbols are listed in decreasing order of significance, the JSON Schema library name/version should precede the more generic HTTP library name (if any). For example:


        User-Agent: product-name/5.4.1 so-cool-json-schema/1.0.2 curl/7.43.0

Clients SHOULD be able to make requests with a "From" header so that server operators can contact the owner of a potentially misbehaving script.

## Key Implementation Considerations for Reference Handlers

### 1. **Dynamic Reference Resolution**
- Implement runtime resolution for `$dynamicRef` keywords
- Track dynamic scope during instance evaluation
- Support cooperative extension mechanism via `$dynamicAnchor`
- Fallback to static `$ref` behavior when no dynamic anchor found

### 2. **Enhanced Base URI Handling**
- Support both absolute-URI and empty fragment forms for `$id`
- Implement canonical URI determination (empty fragment = no fragment)
- Handle backwards compatibility for empty fragments
- Validate fragment restrictions (no non-empty fragments in `$id`)

### 3. **Advanced Anchor Support**
- Support both `$anchor` and `$dynamicAnchor` keywords
- Validate NCName format requirements for anchor values
- Detect and handle duplicate anchor names within same resource
- Maintain anchor-to-URI mappings for resolution

### 4. **Compound Document Handling**
- Support bundling multiple schema resources in single document
- Handle differing dialects within compound documents
- Validate individual schema resources separately
- Maintain proper `$id` tracking for bundled resources

### 5. **Adjacent Keywords with References**
- Support keywords alongside `$ref` in same schema object
- Implement proper annotation and assertion collection
- Handle unevaluated properties and items correctly
- Maintain reference resolution behavior with adjacent keywords

### 6. **Schema Loading and Caching**
- Implement proper initial base URI determination (RFC 3986 Section 5.1)
- Support pre-loading of schema associations
- Handle HTTP caching headers for remote schemas
- Validate against security considerations for remote loading

### 7. **Fragment Resolution Enhancement**
- Support both JSON Pointer and plain name fragments
- Handle canonical vs non-canonical URI distinctions
- Implement proper fragment resolution across resource boundaries
- Maintain interoperability with relocated schema resources

### 8. **Error Handling and Security**
- Detect and prevent infinite recursion loops
- Validate URI syntax and format requirements
- Handle undefined behavior for unknown keyword structures
- Implement security measures for external schema access

### 9. **Performance Optimization**
- Cache dynamic scope calculations
- Optimize runtime resolution for `$dynamicRef`
- Support lazy loading of external schemas
- Minimize redundant URI resolution operations

### 10. **Compatibility and Migration**
- Support migration from Draft 2019-09 recursive references
- Handle differences in vocabulary systems
- Maintain backwards compatibility where possible
- Document implementation-specific behaviors

## Critical Differences from Other Versions

| Feature | Draft 2020-12 | Draft 2019-09 | Notes |
|---------|---------------|---------------|-------|
| **Dynamic References** | `$dynamicRef`/`$dynamicAnchor` | `$recursiveRef`/`$recursiveAnchor` | Major change in recursive reference mechanism |
| **Adjacent Keywords** | Allowed with `$ref` | Allowed with `$ref` | Consistent across both drafts |
| **Fragment Handling** | Empty fragment allowed (not recommended) | Empty fragment handling | Stricter guidance in 2020-12 |
| **Compound Documents** | Formal bundling specification | Less formal | Enhanced multi-document support |
| **Anchor Format** | NCName production (XML) | Similar but different regex | Stricter format requirements |
| **Meta-Schema Extensions** | Enhanced via dynamic references | Enhanced via recursive references | Improved extension mechanism |
| **$defs Location** | Consistent with 2019-09 | Moved from definitions | Stable across versions |

## Migration from Draft 2019-09

### Key Changes to Handle

1. **Replace Recursive References**:
   - `$recursiveRef` → `$dynamicRef`
   - `$recursiveAnchor` → `$dynamicAnchor`

2. **Update Anchor Validation**:
   - Ensure NCName format compliance
   - Handle stricter anchor naming rules

3. **Enhanced Fragment Handling**:
   - Implement canonical URI handling for empty fragments
   - Update base URI resolution logic

4. **Compound Document Support**:
   - Add bundling/unbundling capabilities
   - Support multiple dialects in single document

## Draft 2020-12 Advantages

1. **Improved Dynamic References**: More intuitive and powerful than recursive references
2. **Better Bundling Support**: Formal specification for compound documents
3. **Enhanced Interoperability**: Clearer rules for cross-resource references
4. **Security Improvements**: Better guidance for external schema handling
5. **Performance Benefits**: More efficient dynamic scope resolution

This document provides the foundation for implementing JSON Schema Draft 2020-12 reference resolution in a reference handler library, with particular emphasis on the enhanced dynamic reference system and compound document support that distinguish this version as the current stable specification.