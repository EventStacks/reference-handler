/**
 * Specification detection logic
 * 
 * This module provides functions to detect the type and version of different
 * specifications (AsyncAPI, OpenAPI, JSON Schema) from document content.
 */

import {
  SpecificationType,
  JsonSchemaDraft,
  OpenApiVersion,
  AsyncApiVersion,
  SpecificationContext,
  JsonSchemaContext,
  OpenApiContext,
  AsyncApiContext
} from './context.js';

/**
 * Detect the specification type and version from a document
 */
export function detectSpecification(document: any, path: string[] = []): SpecificationContext {
  if (!document || typeof document !== 'object') {
    return createUnknownContext(path);
  }

  // Try AsyncAPI detection first (has most specific markers)
  const asyncApiContext = detectAsyncApi(document, path);
  if (asyncApiContext) return asyncApiContext;

  // Try OpenAPI detection
  const openApiContext = detectOpenApi(document, path);
  if (openApiContext) return openApiContext;

  // Try JSON Schema detection
  const jsonSchemaContext = detectJsonSchema(document, path);
  if (jsonSchemaContext) return jsonSchemaContext;

  // Default to unknown
  return createUnknownContext(path);
}

/**
 * Detect AsyncAPI specification
 */
export function detectAsyncApi(document: any, path: string[] = []): AsyncApiContext | null {
  // AsyncAPI 2.x detection
  if (document.asyncapi && typeof document.asyncapi === 'string') {
    const version = parseAsyncApiVersion(document.asyncapi);
    if (version) {
      return createAsyncApiContext(version, path, document);
    }
  }

  // AsyncAPI 3.0+ detection (if different format is used)
  if (document.asyncapi === '3.0.0' || document.asyncapi?.startsWith?.('3.')) {
    return createAsyncApiContext(AsyncApiVersion.V3_0, path, document);
  }

  return null;
}

/**
 * Detect OpenAPI specification
 */
export function detectOpenApi(document: any, path: string[] = []): OpenApiContext | null {
  // OpenAPI 3.x detection
  if (document.openapi && typeof document.openapi === 'string') {
    const version = parseOpenApiVersion(document.openapi);
    if (version) {
      return createOpenApiContext(version, path, document);
    }
  }

  // Swagger 2.0 detection (legacy OpenAPI)
  if (document.swagger === '2.0') {
    return createOpenApiContext(OpenApiVersion.V2_0, path, document);
  }

  return null;
}

/**
 * Detect JSON Schema specification
 */
export function detectJsonSchema(document: any, path: string[] = []): JsonSchemaContext | null {
  // Explicit $schema detection
  if (document.$schema && typeof document.$schema === 'string') {
    const draft = parseJsonSchemaDraft(document.$schema);
    if (draft) {
      return createJsonSchemaContext(draft, path, document);
    }
  }

  // Heuristic detection based on common JSON Schema keywords
  if (hasJsonSchemaKeywords(document)) {
    // Default to Draft 07 if no explicit $schema (most common)
    return createJsonSchemaContext(JsonSchemaDraft.DRAFT_07, path, document);
  }

  return null;
}

/**
 * Parse AsyncAPI version string
 */
function parseAsyncApiVersion(version: string): AsyncApiVersion | null {
  const normalized = version.trim();
  
  if (normalized.startsWith('2.0')) return AsyncApiVersion.V2_0;
  if (normalized.startsWith('2.1')) return AsyncApiVersion.V2_1;
  if (normalized.startsWith('2.2')) return AsyncApiVersion.V2_2;
  if (normalized.startsWith('2.3')) return AsyncApiVersion.V2_3;
  if (normalized.startsWith('2.4')) return AsyncApiVersion.V2_4;
  if (normalized.startsWith('2.5')) return AsyncApiVersion.V2_5;
  if (normalized.startsWith('2.6')) return AsyncApiVersion.V2_6;
  if (normalized.startsWith('3.0')) return AsyncApiVersion.V3_0;
  
  return null;
}

/**
 * Parse OpenAPI version string
 */
function parseOpenApiVersion(version: string): OpenApiVersion | null {
  const normalized = version.trim();
  
  if (normalized.startsWith('3.0')) return OpenApiVersion.V3_0;
  if (normalized.startsWith('3.1')) return OpenApiVersion.V3_1;
  if (normalized.startsWith('3.2')) return OpenApiVersion.V3_2;
  
  return null;
}

/**
 * Parse JSON Schema draft from $schema URI
 */
function parseJsonSchemaDraft(schemaUri: string): JsonSchemaDraft | null {
  const uri = schemaUri.toLowerCase();
  
  if (uri.includes('draft-04') || uri.includes('draft/04')) return JsonSchemaDraft.DRAFT_04;
  if (uri.includes('draft-05') || uri.includes('draft/05')) return JsonSchemaDraft.DRAFT_05;
  if (uri.includes('draft-06') || uri.includes('draft/06')) return JsonSchemaDraft.DRAFT_06;
  if (uri.includes('draft-07') || uri.includes('draft/07')) return JsonSchemaDraft.DRAFT_07;
  if (uri.includes('2019-09')) return JsonSchemaDraft.DRAFT_2019_09;
  if (uri.includes('2020-12')) return JsonSchemaDraft.DRAFT_2020_12;
  
  return null;
}

/**
 * Check if document has JSON Schema keywords (heuristic detection)
 */
function hasJsonSchemaKeywords(document: any): boolean {
  const jsonSchemaKeywords = [
    'type', 'properties', 'items', 'required', 'enum',
    'allOf', 'oneOf', 'anyOf', 'not', 'if', 'then', 'else',
    'definitions', '$defs', '$ref', '$id', 'id', '$anchor'
  ];
  
  return jsonSchemaKeywords.some(keyword => keyword in document);
}

/**
 * Create AsyncAPI context
 */
function createAsyncApiContext(version: AsyncApiVersion, path: string[], document: any): AsyncApiContext {
  const isV3 = version === AsyncApiVersion.V3_0;
  const baseUri = extractBaseUri(document, SpecificationType.ASYNCAPI);
  
  const context: AsyncApiContext = {
    type: SpecificationType.ASYNCAPI,
    version,
    path: [...path],
    supportsMultiFormatSchemas: isV3,
    supportsRuntimeExpressions: isV3,
    isOperationCentric: isV3,
    supportsEnhancedTraits: isV3,
    metadata: {
      originalDocument: document
    }
  };
  
  if (baseUri) {
    context.baseUri = baseUri;
  }
  
  return context;
}

/**
 * Create OpenAPI context
 */
function createOpenApiContext(version: OpenApiVersion, path: string[], document: any): OpenApiContext {
  const jsonSchemaVersion = getJsonSchemaVersionForOpenApi(version);
  const baseUri = extractBaseUri(document, SpecificationType.OPENAPI);
  
  const context: OpenApiContext = {
    type: SpecificationType.OPENAPI,
    version,
    path: [...path],
    jsonSchemaVersion,
    supportsRefExtensions: version === OpenApiVersion.V3_1 || version === OpenApiVersion.V3_2,
    supportsSelfField: version === OpenApiVersion.V3_2,
    componentsStructure: version === OpenApiVersion.V2_0 ? 'separate' : 'unified',
    metadata: {
      originalDocument: document
    }
  };
  
  if (baseUri) {
    context.baseUri = baseUri;
  }
  
  return context;
}

/**
 * Create JSON Schema context
 */
function createJsonSchemaContext(draft: JsonSchemaDraft, path: string[], document: any): JsonSchemaContext {
  const isDraft06Plus = [
    JsonSchemaDraft.DRAFT_06,
    JsonSchemaDraft.DRAFT_07,
    JsonSchemaDraft.DRAFT_2019_09,
    JsonSchemaDraft.DRAFT_2020_12
  ].includes(draft);
  
  const isDraft2019Plus = [
    JsonSchemaDraft.DRAFT_2019_09,
    JsonSchemaDraft.DRAFT_2020_12
  ].includes(draft);
  
  const isDraft2020Plus = draft === JsonSchemaDraft.DRAFT_2020_12;
  const baseUri = extractBaseUri(document, SpecificationType.JSON_SCHEMA);
  
  const context: JsonSchemaContext = {
    type: SpecificationType.JSON_SCHEMA,
    version: draft,
    path: [...path],
    supportsBooleanSchemas: isDraft06Plus,
    supportsAdjacentKeywords: isDraft2019Plus,
    supportsDynamicRefs: isDraft2020Plus,
    idKeyword: isDraft06Plus ? '$id' : 'id',
    defsKeyword: isDraft2019Plus ? '$defs' : 'definitions',
    metadata: {
      originalDocument: document
    }
  };
  
  if (baseUri) {
    context.baseUri = baseUri;
  }
  
  return context;
}

/**
 * Create unknown context
 */
function createUnknownContext(path: string[]): SpecificationContext {
  return {
    type: SpecificationType.UNKNOWN,
    version: 'unknown',
    path: [...path],
    metadata: {}
  };
}

/**
 * Get JSON Schema version used by OpenAPI version
 */
function getJsonSchemaVersionForOpenApi(version: OpenApiVersion): JsonSchemaDraft {
  switch (version) {
    case OpenApiVersion.V2_0:
      return JsonSchemaDraft.DRAFT_04; // Subset of Draft 4
    case OpenApiVersion.V3_0:
      return JsonSchemaDraft.DRAFT_05; // Wright-00 (similar to Draft 5)
    case OpenApiVersion.V3_1:
    case OpenApiVersion.V3_2:
      return JsonSchemaDraft.DRAFT_2020_12;
    default:
      return JsonSchemaDraft.DRAFT_07; // Safe default
  }
}

/**
 * Extract base URI from document based on specification type
 */
function extractBaseUri(document: any, type: SpecificationType): string | undefined {
  switch (type) {
    case SpecificationType.JSON_SCHEMA:
      return document.$id || document.id;
    
    case SpecificationType.OPENAPI:
      // OpenAPI 3.2 $self field
      if (document.$self) return document.$self;
      // OpenAPI 3.0+ server URLs (use first server as base)
      if (document.servers?.[0]?.url) return document.servers[0].url;
      return undefined;
    
    case SpecificationType.ASYNCAPI:
      // AsyncAPI doesn't have explicit base URI control like OpenAPI
      return undefined;
    
    default:
      return undefined;
  }
}

/**
 * Detect nested specification contexts (e.g., JSON Schema within AsyncAPI)
 */
export function detectNestedContext(
  document: any,
  parentContext: SpecificationContext,
  path: string[]
): SpecificationContext | null {
  // Handle JSON Schema embedded in AsyncAPI/OpenAPI
  if (parentContext.type === SpecificationType.ASYNCAPI || parentContext.type === SpecificationType.OPENAPI) {
    // Check if this looks like a JSON Schema
    if (document.$schema || hasJsonSchemaKeywords(document)) {
      const jsonSchemaContext = detectJsonSchema(document, path);
      if (jsonSchemaContext) {
        jsonSchemaContext.parent = parentContext;
        return jsonSchemaContext;
      }
    }
  }
  
  // Handle OpenAPI schemas embedded in AsyncAPI (AsyncAPI 3.0 multi-format support)
  if (parentContext.type === SpecificationType.ASYNCAPI) {
    const asyncApiContext = parentContext as AsyncApiContext;
    if (asyncApiContext.supportsMultiFormatSchemas) {
      // Check for OpenAPI-style schema
      if (document.openapi || (document.type && document.properties)) {
        // This might be an OpenAPI schema format
        const openApiContext = detectOpenApi(document, path);
        if (openApiContext) {
          openApiContext.parent = parentContext;
          return openApiContext;
        }
      }
    }
  }
  
  return null;
}
