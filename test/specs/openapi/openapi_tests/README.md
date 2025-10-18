# OpenAPI Test Suite

This directory contains comprehensive tests for OpenAPI specifications across all major versions (2.0, 3.0, 3.1, and 3.2).

## Test Coverage Overview

### OpenAPI 2.0 (Swagger) Tests

#### 1. **openapi-2.0-definitions/**
Tests basic OpenAPI 2.0 structure with `definitions` section.
- Basic `definitions` structure
- Internal references using `#/definitions/{name}` pattern

#### 2. **openapi-2.0-external-refs/**
Tests external file references in OpenAPI 2.0.
- External references to definition files
- Parameters and responses references
- Multi-file schema composition
- Cross-file reference resolution

#### 3. **openapi-2.0-circular/**
Tests circular reference handling in OpenAPI 2.0.
- Circular references between definitions
- Self-referential schemas (tree structures)
- `allOf` with circular references

#### 4. **detect-openapi-2.0/**
Tests OpenAPI 2.0 detection and identification.

### OpenAPI 3.0 Tests

#### 5. **openapi-3.0-components/**
Tests the `components` structure introduced in OpenAPI 3.0.
- Schema references (`#/components/schemas/`)
- Parameter references
- Response references
- Example references
- RequestBody references
- Header references
- Validates that summary/description are NOT supported in Reference Objects (3.0 limitation)

#### 6. **openapi-3.0-composition/**
Tests schema composition features in OpenAPI 3.0.
- `allOf` composition with references
- `oneOf` composition (exclusive choice)
- `anyOf` composition (inclusive choice)
- Nested composition
- Discriminator with references
- Complex inheritance patterns

### OpenAPI 3.1 Tests

#### 7. **openapi-3.1-ref-extensions/**
Tests Reference Object extensions (summary, description) introduced in OpenAPI 3.1.
- Basic reference extensions
- Summary and description override

#### 8. **openapi-3.1-ref-override/**
Enhanced tests for Reference Object override behavior.
- Preserving summary/description in Reference Objects
- Overriding referenced schema summary/description
- Nested reference overrides
- Parameter and response reference overrides

#### 9. **openapi-3.1-schema-features/**
Tests JSON Schema 2020-12 features available in OpenAPI 3.1.
- `$id` keyword support for base URI
- `$anchor` keyword for fragment identifiers
- `if/then/else` conditional schemas
- `prefixItems` for tuple validation
- `dependentSchemas` for conditional validation
- `patternProperties` with references
- `unevaluatedProperties` validation

#### 10. **openapi-3.1-pathitems/**
Tests `pathItems` in components (new in OpenAPI 3.1).
- PathItem references from components
- Nested references within PathItems
- Parameters in reusable PathItems
- Multiple PathItem references
- External PathItem references

### OpenAPI 3.2 Tests

#### 11. **openapi-3.2-self-field/**
Tests basic `$self` field functionality (new in OpenAPI 3.2).
- `$self` field for base URI
- Base URI resolution with `$self`

#### 12. **openapi-3.2-multi-document/**
Tests multi-document scenarios with `$self`.
- Absolute `$self` URIs
- Cross-document references with `$self`
- `$self` and `$id` interaction
- Reference resolution against `$self` base URI

#### 13. **openapi-3.2-relative-self/**
Tests relative `$self` URIs.
- Relative `$self` resolution
- Environment-agnostic APIs
- Nested references with relative base
- External schema references with relative `$self`

#### 14. **openapi-3.2-base-uri-priority/**
Tests base URI resolution priority order.
- `$self` priority over retrieval URI
- `$id` for schema base URI
- Nested `$id` within document with `$self`
- Mixed `$self` and `$id` scenarios
- Fallback to retrieval URI

#### 15. **detect-openapi-3.2/**
Tests OpenAPI 3.2 detection.

### Cross-Version Tests

#### 16. **cross-version-migration/**
Tests compatibility and migration patterns across OpenAPI versions.
- OpenAPI 2.0 document structure
- OpenAPI 3.0 document structure
- OpenAPI 3.1 document structure
- OpenAPI 3.2 document structure
- Reference location differences (definitions vs components)
- Response structure differences (2.0 vs 3.x)

#### 17. **version-detection/**
Tests proper version detection and version-specific feature handling.
- Detection of OpenAPI 2.0 (Swagger)
- Detection of OpenAPI 3.0.x
- Detection of OpenAPI 3.1.x
- Detection of OpenAPI 3.2.x
- Version-specific feature validation
- Mixed document versions in multi-file scenarios

#### 18. **security-schemes-versions/**
Tests security scheme handling across versions.
- `securityDefinitions` in OpenAPI 2.0
- `securitySchemes` in OpenAPI 3.0+
- Security scheme references
- Different security types across versions
- OAuth2 structure differences

## Key Features Tested

### Reference Resolution
- Internal references (`#/...`)
- External references (relative and absolute paths)
- Cross-document references
- Circular reference handling
- Self-referential schemas

### Version-Specific Features

**OpenAPI 2.0:**
- `definitions` section
- `securityDefinitions`
- Simple reference model (no summary/description)
- Limited JSON Schema (Draft 4 subset)

**OpenAPI 3.0:**
- `components` structure
- Schema composition (`allOf`, `oneOf`, `anyOf`)
- Multiple component types
- JSON Schema Draft Wright-00 (Draft 5)

**OpenAPI 3.1:**
- Reference Object extensions (summary, description)
- Full JSON Schema 2020-12 support
- `$id` and `$anchor` support
- `pathItems` in components
- Advanced schema features (if/then/else, prefixItems, etc.)

**OpenAPI 3.2:**
- `$self` field for base URI control
- Base URI resolution priority
- Relative `$self` support
- Enhanced multi-document support

### Schema Composition
- `allOf` (inheritance/merging)
- `oneOf` (exclusive choice)
- `anyOf` (inclusive choice)
- Nested composition
- Discriminator patterns

### JSON Schema Features
- Conditional schemas (if/then/else)
- Tuple validation (prefixItems)
- Pattern properties
- Dependent schemas
- Unevaluated properties

## Test Patterns

All tests follow a consistent pattern:
1. **Setup**: Load schema file(s)
2. **Action**: Parse, resolve, or dereference using `$RefParser`
3. **Assertion**: Verify expected structure and values

## Running Tests

```bash
# Run all OpenAPI tests
npm test test/specs/openapi

# Run specific version tests
npm test test/specs/openapi/openapi-2.0-*
npm test test/specs/openapi/openapi-3.0-*
npm test test/specs/openapi/openapi-3.1-*
npm test test/specs/openapi/openapi-3.2-*

# Run cross-version tests
npm test test/specs/openapi/cross-version-*
npm test test/specs/openapi/version-detection
```

## Test Files Structure

Each test directory contains:
- `*.spec.ts` - Test file with assertions
- `schema.yaml` - Main OpenAPI document
- Additional `.yaml`/`.json` files - External schemas/references

## Coverage Summary

- **Total test suites**: 18+
- **OpenAPI versions covered**: 2.0, 3.0, 3.1, 3.2
- **Test categories**:
  - Basic structure and references
  - External and circular references
  - Schema composition
  - Version-specific features
  - Cross-version compatibility
  - Security schemes
  - Base URI resolution
  - Multi-document scenarios

## Notes

- Tests are designed to validate both successful scenarios and proper error handling
- Some tests expect certain features to NOT be present (e.g., no ref extensions in 3.0)
- Cross-version tests help ensure migration paths work correctly
- All tests respect the specification constraints of each OpenAPI version

