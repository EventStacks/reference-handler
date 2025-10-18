Original documentation: https://spec.openapis.org/oas/v3.2.0

## Key Innovation: $self Field

**Major Addition**: OpenAPI 3.2 introduces the $self field at the top level to allow users to define the base URI of the document, used to resolve relative references.

## 4.1.2 OpenAPI Description Structure

An OpenAPI Description (OAD) formally describes the surface of an API and its semantics. An OAD MAY be made up of a single document, or be distributed across multiple documents that are connected by various fields using URI references and implicit connections.

**Critical Requirements**:
- All documents in an OAD MUST have either an OpenAPI Object or a Schema Object at the root
- Documents MUST be parsed as complete documents
- Entry document (containing OpenAPI Object) SHOULD be named `openapi.json` or `openapi.yaml`

### 4.1.2.1 Parsing Documents

**Full Document Parsing Requirement**: Each document in an OAD MUST be fully parsed in order to locate possible reference targets. This includes JSON Schema Specification Draft 2020-12 parsing requirements with base URI modifications.

**Reference Targets** are defined by:
- OpenAPI Object's `$self` field
- Schema Object's `$id`, `$anchor`, and `$dynamicAnchor` keywords

**Critical Rule**: Implementations MUST NOT treat a reference as unresolvable before completely parsing all documents provided to the implementation.

⚠️ **Warning**: Fragmentary parsing (parsing only referenced parts) can result in implementation-defined or undefined behavior.

### 4.1.2.2 Relative References in API Description URIs

URIs used as references within an OpenAPI Description are resolved as identifiers (not API URLs). Unless specified otherwise, all URI fields MAY be relative references per RFC3986 Section 4.2.

#### 4.1.2.2.1 Establishing the Base URI

**Base URI Resolution Order** (RFC3986 Section 5.1.1 – 5.1.4):

1. **Content-based**: `$self` field (OpenAPI Object) or `$id` field (Schema Object)
2. **Encapsulating entity**: Container format URI
3. **Retrieval URI**: Document's source location
4. **Application default**: Implementation-specific fallback

**Critical for $self**: If `$self` is a relative URI reference, it is resolved against the next possible base URI source before being used for resolving other relative URI references.

#### 4.1.2.2.2 Resolving URI Fragments

If a URI contains a fragment identifier:
- Use the fragment resolution mechanism of the referenced document
- For JSON/YAML documents: interpret fragment as JSON Pointer (RFC6901)

#### 4.1.2.2.3 Relative URI References in CommonMark Fields

Relative references in CommonMark hyperlinks are resolved in their rendered context, which might differ from the API description context.

### 4.1.2.3 Resolving Implicit Connections

Several features require resolution of non-URI-based connections to other parts of the OAD:

**Resolution Strategy**:
- **Single-document OADs**: Unambiguous resolution
- **Multi-document OADs**: Implementation-defined within constraints

**Recommendations**:
- Components/Tag Object names: Resolve from entry document
- Operation Object by operationId: Consider all parsed documents
- Use URI-based alternatives when available for maximum interoperability

## OpenAPI Object with $self Field

The OpenAPI Object is the root document object of the OpenAPI document.

### Critical New Field: $self

| Field Name | Type | Description |
|------------|------|-------------|
| $self | string | A URI reference that serves as the default Base URI for all relative URI references in the document. |

**Key Points**:
- $self allows explicit base URI definition independent of retrieval location
- Enables portable API descriptions across different environments
- Can be relative or absolute URI
- Highest precedence for base URI resolution

## Reference Object (Enhanced from 3.1)

A simple object to allow referencing other components in the OpenAPI document, internally and externally.

### Fixed Fields

| Field Name | Type | Description |
|------------|------|-------------|
| $ref | string | **REQUIRED.** The reference identifier. This MUST be in the form of a URI. |
| summary | string | A short summary which by default SHOULD override that of the referenced component. |
| description | string | A description which by default SHOULD override that of the referenced component. CommonMark syntax MAY be used for rich text representation. |

### Reference Resolution with $self

```yaml
# Example with $self base URI
openapi: 3.2.0
$self: https://example.com/api/openapi
paths:
  /foo:
    get:
      requestBody:
        $ref: "shared/foo#/components/requestBodies/Foo"
```

The relative reference resolves against $self to: `https://example.com/api/shared/foo#/components/requestBodies/Foo`

## Schema Object (Full JSON Schema 2020-12)

The Schema Object is a superset of JSON Schema Specification Draft 2020-12, with the same enhanced features as OpenAPI 3.1.

### 4.24.7 Specifying Schema Dialects

**Schema Dialect Detection**:
- `$schema` keyword MAY be present in Schema Object resource roots
- If present, MUST be used to determine processing dialect
- Allows use of different JSON Schema drafts
- `jsonSchemaDialect` in OpenAPI Object sets default for all Schema Objects
- `$schema` in individual Schema Object overrides default

**Dialect Hierarchy**:
1. `$schema` in individual Schema Object (highest precedence)
2. `jsonSchemaDialect` in OpenAPI Object
3. OAS dialect schema id (default fallback)

## Components Object

The Components Object holds a set of reusable objects for different aspects of the OAS.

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

## F. Base URI Determination and Reference Resolution Examples

### F.1 Base URI Within Content ($self Field)

**Highest precedence**: Content-based base URI using $self field.

```yaml
# Document retrieved from: file://home/someone/src/api/openapi.yaml
openapi: 3.2.0
$self: https://example.com/api/openapi  # Override retrieval URI
info:
  title: Example API
  version: 1.0
paths:
  /foo:
    get:
      requestBody:
        $ref: "shared/foo#/components/requestBodies/Foo"
```

```yaml
# Referenced document: https://git.example.com/shared/blob/main/shared/foo.yaml
openapi: 3.2.0
$self: https://example.com/api/shared/foo  # Override retrieval URI
info:
  title: Shared components for all APIs
  version: 1.0
components:
  requestBodies:
    Foo:
      content:
        application/json:
          schema:
            $ref: ../schemas/foo
  schemas:
    Foo:
      $id: https://example.com/api/schemas/foo
      properties:
        bar:
          $ref: bar
    Bar:
      $id: https://example.com/api/schemas/bar
      type: string
```

**Resolution Process**:
1. `$ref: "shared/foo#/components/requestBodies/Foo"` resolved against `$self` → `https://example.com/api/shared/foo#/components/requestBodies/Foo`
2. Matches second document's `$self`, target is `#/components/requestBodies/Foo`
3. In second document, `$ref: ../schemas/foo` resolved against `$self` → `https://example.com/api/schemas/foo`
4. Matches `$id` at `#/components/schemas/Foo/$id`
5. `$ref: bar` resolved against nearest `$id` → `https://example.com/api/schemas/bar`

### F.5 Relative $self and $id Example

```yaml
# Retrieved from: https://staging.example.com/api/openapi
openapi: 3.2.0
$self: /api/openapi  # Relative to retrieval host
info:
  title: Example API
  version: 1.0
paths:
  /foo:
    get:
      requestBody:
        $ref: "shared/foo#/components/requestBodies/Foo"
```

**Benefit**: Same documents work across environments:
- **Staging**: `https://staging.example.com/api/openapi`
- **Production**: `https://example.com/api/openapi`  
- **Development**: `https://localhost:8080/api/openapi`

F.2 Base URI From Encapsulating Entity

If no base URI can be determined within the content, the next location to search is any encapsulating entity ([RFC3986] Section 5.1.2).

This is common for Schema Objects encapsulated within an OpenAPI document. An example of an OpenAPI Object itself being encapsulated in another entity would be a multipart/related archive ([RFC2557]), such as the following multipart/related; boundary="boundary-example"; type="application/openapi+yaml" document. Note that this is purely an example, and support for such multipart documents or any other format that could encapsulate an OpenAPI Object is not a requirement of this specification.

RFC2557 was written to allow sending hyperlinked sets of documents as email attachments, in which case there would not be a retrieval URI for the multipart attachment (although the format could also be used in HTTP as well).

--boundary-example
Content-Type: application/openapi+yaml
Content-Location: https://example.com/api/openapi.yaml

openapi: 3.2.0
info:
  title: Example API
  version: 1.0
  externalDocs:
    url: docs.html
components:
  requestBodies:
    Foo:
      content:
        application/json:
          schema:
            $ref: "#/components/api/schemas/Foo"
  schemas:
    Foo:
      properties:
        bar:
          $ref: schemas/bar
--boundary-example
Content-Type: application/schema+json
Content-Location: https://example.com/api/schemas/bar

{
  "type": "string"
}
--boundary-example
Content-Type: text/html
Content-Location: https://example.com/api/docs.html

<html>
  <head>
    <title>API Documentation</title>
  </head>
  <body>
    <p>Awesome documentation goes here</p>
  </body>
</html>
--boundary-example
In this example, the URI for each part, which also serves as its base URI, comes from the part’s Content-Location header as specified by RFC2557. Since the Schema Object at #/components/schemas/Foo does not contain an $id, the reference in its subschema uses the OpenAPI document’s base URI, which is taken from the Content-Location header of its part within the multipart/related format. The resulting reference to https://example.com/schemas/bar matches the Content-Location header of the second part, which according to RFC2557 allows the reference target to be located within the multipart archive.

Similarly, the url field of the External Documentation Object is resolved against the base URI from Content-Location, producing https://example.com/api/docs.html which matches the Content-Location of the third part.

F.3 Base URI From the Retrieval URI

If no base URI is provided from either of the previous sources, the next source is the retrieval URI ([RFC3986] Section 5.1.3).

Assume this document was retrieved from https://example.com/api/openapis.yaml:

openapi: 3.2.0
info:
  title: Example API
  version: 1.0
components:
  requestBodies:
    Foo:
      content:
        application/json:
          schema:
            $ref: schemas/foo
Assume this document was retrieved from https://example.com/api/schemas/foo:

{
  "type": "object",
  "properties": {
    "bar": {
      "type": "string"
    }
  }
}
Resolving the $ref: schemas/foo against the retrieval URI of the OpenAPI document produces https://example.com/api/schemas/foo, the retrieval URI of the JSON Schema document.

F.4 Application-Specific Default Base URI

When constructing an OpenAPI document in memory that does not have a $self, or an encapsulating entity, or a retrieval URI, applications can resolve internal (fragment-only) references by assuming a default base URI ([RFC3986] Section 5.1.4). While this sort of internal resolution can be performed in practice without choosing a base URI, choosing one, such as a URN with a randomly generated UUID (e.g. urn:uuid:f26cdaad-3193-4398-a838-4ecb7326c4c5) avoids the need to implement it as a special case.

F.5 Resolving Relative $self and $id

Let’s re-consider the first example in this appendix, but with relative URI references for $self and $id, and retrieval URIs that support that relative usage:

Assume that the following is retrieved from https://staging.example.com/api/openapi:

openapi: 3.2.0
$self: /api/openapi
info:
  title: Example API
  version: 1.0
paths:
  /foo:
    get:
      requestBody:
        $ref: "shared/foo#/components/requestBodies/Foo"
Assume the retrieval URI for the following document is https://staging.example.com/api/shared/foo:

openapi: 3.2.0
$self: /api/shared/foo
info:
  title: Shared components for all APIs
  version: 1.0
components:
  requestBodies:
    Foo:
      content:
        application/json:
          schema:
            $ref: ../schemas/foo
  schemas:
    Foo:
      $id: /api/schemas/foo
      properties:
        bar:
          $ref: bar
    Bar:
      $id: /api/schemas/bar
      type: string
In this example, all of the $self and $id values are relative URI references consisting of an absolute path. This allows the retrieval URI to set the host (and scheme), in this case https://staging.example.com, resulting in the first document’s $self being https://staging.example.com/openapi, and the second document’s $self being https://staging.example.com/api/shared/foo, with $id values of https://staging.example.com/api/schemas/foo and https://staging.example.com/api/schemas/bar. Relative $self and $id values of this sort allow the same set of documents to work when deployed to other hosts, e.g. https://example.com (production) or https://localhost:8080 (local development).

G. Appendix G: Parsing and Resolution Guidance

Implementations MAY support complete-document parsing in any of the following ways:

Detecting OpenAPI or JSON Schema documents using media types
Detecting OpenAPI documents through the root openapi field
Detecting JSON Schema documents through detecting keywords or otherwise successfully parsing the document in accordance with the JSON Schema specification
Additional mechanisms can be used to support documents with Objects other than an OpenAPI Object or a Schema Object at the root, but note that the resulting behavior is implementation-defined:

Detecting a document containing a referenceable Object at its root based on the expected type of the reference
Allowing users to configure the type of documents that might be loaded due to a reference to a non-root Object
G.1 Warnings Regarding Fragmentary Parsing

Implementations that parse referenced fragments of OpenAPI content without regard for the content of the rest of the containing document will miss keywords that change the meaning and behavior of the reference target. In particular, failing to take into account keywords that change the base URI introduces security risks by causing references to resolve to unintended URIs, with unpredictable results. While some implementations support this sort of parsing due to the requirements of past versions of this specification, in version 3.1 and later, the result of parsing fragments in isolation is undefined and likely to contradict the requirements of this specification.

While it is possible to structure certain OpenAPI Descriptions to ensure that they will behave correctly when references are parsed as isolated fragments, depending on this is NOT RECOMMENDED. This specification does not explicitly enumerate the conditions under which such behavior is safe and provides no guarantee for continued safety in any future versions of the OAS.

G.2 Conflicts Between Field Types and Reference Contexts

JSON or YAML objects within an OAD are interpreted as specific Objects (such as Operation Objects, Response Objects, Reference Objects, etc.) based on their context. Depending on how references are arranged, a given JSON or YAML object can be interpreted in multiple different contexts:

As the root object of the entry document, which is always interpreted as an OpenAPI Object
As the Object type implied by its parent Object’s field within the document
As a reference target, with the Object type matching the reference source’s context
If the same JSON/YAML object is parsed multiple times and the respective contexts require it to be parsed as different Object types, the resulting behavior is implementation defined, and MAY be treated as an error if detected. An example would be referencing an empty Schema Object under #/components/schemas where a Path Item Object is expected, as an empty object is valid for both types. For maximum interoperability, it is RECOMMENDED that OpenAPI Description authors avoid such scenarios.

G.3 Guidance Regarding Implicit Connections

The following Objects and Fields involve the use of implicit connections:

Source	Target	Alternative
Security Requirement Object {name}	Security Scheme Object name under the Components Object	n/a
Discriminator Object mapping (implicit, or explicit name syntax)	Schema Object name under the Components Object	mapping (explicit URI syntax)
Operation Object tags	Tag Object name (in the OpenAPI Object’s tags array)	n/a
Link Object operationId	Operation Object operationId	operationRef
An additional implicit connection involves appending the templated URL paths of the Paths Object to the appropriate Server Object’s url field. This connection is unambiguous because only the entry document’s Paths Object contributes URLs to the described API.

The implicit connections in the Security Requirement Object and Discriminator Object rely on the component name, which is the name of the property holding the component in the appropriately typed sub-object of the Components Object. For example, the component name of the Schema Object at #/components/schemas/Foo is Foo. The implicit connection of tags in the Operation Object uses the name field of Tag Objects, which (like the Components Object) are found under the root OpenAPI Object. This means resolving component names and tag names both depend on starting from the correct OpenAPI Object.

For resolving component and tag name connections from a referenced (non-entry) document, it is RECOMMENDED that tools resolve from the entry document, rather than the current document. Resolving component and tag name connections from a referenced (non-entry) document to the entry document as recommended under Resolving Implicit Connections allows components and Tag Objects to be defined next to the API’s deployment information in the top-level array of Server Objects and treated as an interface for referenced documents to access.

For Security Requirement Objects and Discriminator Objects, it is also possible to keep the resolution within the referenced document by using the URI-reference form that these Objects offer.

There are no URI-based alternatives for the Operation Object’s tags field. OAD authors are advised to use external solutions such as the OpenAPI Initiative’s Overlay Specification to simulate sharing Tag Objects across multiple documents.

G.3.1 Implicit Connection Resolution Examples

This section shows how to retrieve an HTTP-accessible multi-document OpenAPI Description (OAD) and resolve a Security Requirement Object in the referenced (non-entry) document. The behavior for Discriminator Object non-URI mappings and for the Operation Object’s tags field operate on the same principles.

First, the entry document is where parsing begins. It defines the MySecurity security scheme to be JWT-based, and it defines a Path Item as a reference to a component in another document:

GET /api/description/openapi HTTP/1.1
Host: www.example.com
Accept: application/openapi+json
"components": {
  "securitySchemes": {
    "MySecurity": {
      "type": "http",
      "scheme": "bearer",
      "bearerFormat": "JWT"
    }
  }
},
"paths": {
  "/foo": {
    "$ref": "other#/components/pathItems/Foo"
  }
}
GET /api/description/openapi HTTP/1.1
Host: www.example.com
Accept: application/openapi+yaml
components:
  securitySchemes:
    MySecurity:
      type: http
      scheme: bearer
      bearerFormat: JWT
paths:
  /foo:
    $ref: 'other#/components/pathItems/Foo'
This entry document references another document, other, without using a file extension. This gives the client the flexibility to choose an acceptable format on a resource-by-resource basis, assuming both representations are available:

GET /api/description/other HTTP/1.1
Host: www.example.com
Accept: application/openapi+json
"components": {
  "securitySchemes": {
    "MySecurity": {
      "type": "http",
      "scheme": "basic"
    }
  },
  "pathItems": {
    "Foo": {
      "get": {
        "security": [
          "MySecurity": []
        ]
      }
    }
  }
}
GET /api/description/other HTTP/1.1
Host: www.example.com
Accept: application/openapi+yaml
components:
  securitySchemes:
    MySecurity:
      type: http
      scheme: basic
  pathItems:
    Foo:
      get:
        security:
          - MySecurity: []
In the other document, the referenced path item has a Security Requirement for a Security Scheme, MySecurity. The same Security Scheme exists in the original entry document. As outlined in Resolving Implicit Connections, MySecurity is resolved with an implementation-defined behavior, but the section formally recommends that tools resolve component names from the entry document. As with all implementation-defined behavior, it is important to check tool documentation to determine which behavior is supported.

