import type { SpecificationInfo, SpecificationHandler, SpecificationFeatures, ResolutionContext } from '../types.js';

/**
 * OpenAPI version strategy interface
 */
export interface OpenApiVersionStrategy {
  getFeatures(): SpecificationFeatures;
  resolveDynamicReference(ref: string, context: ResolutionContext): any;
}

/**
 * Get features for OpenAPI 2.0
 */
function getOpenApi20Features(): SpecificationFeatures {
  return {
    supportsAdjacentKeywords: true, // OpenAPI 2.0 supports reference extensions
    supportsDynamicRefs: false,
    supportsMultiFormat: false,
    baseUriStrategy: 'document', // Uses document location for base URI
    definitionsKeyword: 'definitions', // Uses 'definitions' for schema definitions
    referenceExtensions: ['description', 'summary'], // Supports these in $ref objects
  };
}

/**
 * Resolve dynamic reference for OpenAPI 2.0 (not supported)
 */
function resolveOpenApi20DynamicReference(_ref: string, _context: ResolutionContext): any {
  // OpenAPI 2.0 doesn't support dynamic references
  throw new Error('Dynamic references are not supported in OpenAPI 2.0');
}

/**
 * OpenAPI 2.0 (Swagger) strategy
 */
export const openApi20Strategy: OpenApiVersionStrategy = {
  getFeatures: getOpenApi20Features,
  resolveDynamicReference: resolveOpenApi20DynamicReference,
};

/**
 * Get features for OpenAPI 3.0
 */
function getOpenApi30Features(): SpecificationFeatures {
  return {
    supportsAdjacentKeywords: true, // OpenAPI 3.0 supports reference extensions
    supportsDynamicRefs: false,
    supportsMultiFormat: false,
    baseUriStrategy: 'server', // Uses server URL for base URI (fallback to document)
    definitionsKeyword: 'components/schemas', // Uses components/schemas
    referenceExtensions: ['description', 'summary'], // Supports these in $ref objects
  };
}

/**
 * Resolve dynamic reference for OpenAPI 3.0 (not supported)
 */
function resolveOpenApi30DynamicReference(_ref: string, _context: ResolutionContext): any {
  // OpenAPI 3.0 doesn't support dynamic references
  throw new Error('Dynamic references are not supported in OpenAPI 3.0');
}

/**
 * OpenAPI 3.0 strategy
 */
export const openApi30Strategy: OpenApiVersionStrategy = {
  getFeatures: getOpenApi30Features,
  resolveDynamicReference: resolveOpenApi30DynamicReference,
};

/**
 * Get features for OpenAPI 3.1
 */
function getOpenApi31Features(): SpecificationFeatures {
  return {
    supportsAdjacentKeywords: true, // OpenAPI 3.1 supports reference extensions
    supportsDynamicRefs: false, // OpenAPI 3.1 doesn't use JSON Schema dynamic refs
    supportsMultiFormat: true, // Supports multiple content types
    baseUriStrategy: 'server', // Uses server URL for base URI (fallback to document)
    definitionsKeyword: 'components/schemas', // Uses components/schemas
    referenceExtensions: ['description', 'summary'], // Enhanced reference extensions
  };
}

/**
 * Resolve dynamic reference for OpenAPI 3.1 (not supported)
 */
function resolveOpenApi31DynamicReference(_ref: string, _context: ResolutionContext): any {
  // OpenAPI 3.1 doesn't support dynamic references (uses JSON Schema but not dynamic refs)
  throw new Error('Dynamic references are not supported in OpenAPI 3.1');
}

/**
 * OpenAPI 3.1 strategy
 */
export const openApi31Strategy: OpenApiVersionStrategy = {
  getFeatures: getOpenApi31Features,
  resolveDynamicReference: resolveOpenApi31DynamicReference,
};

/**
 * Get features for OpenAPI 3.2
 */
function getOpenApi32Features(): SpecificationFeatures {
  return {
    supportsAdjacentKeywords: true, // OpenAPI 3.2 supports reference extensions
    supportsDynamicRefs: false, // OpenAPI 3.2 doesn't use JSON Schema dynamic refs
    supportsMultiFormat: true, // Supports multiple content types
    baseUriStrategy: 'self', // Uses $self field for base URI resolution
    definitionsKeyword: 'components/schemas', // Uses components/schemas
    referenceExtensions: ['description', 'summary'], // Enhanced reference extensions
  };
}

/**
 * Resolve dynamic reference for OpenAPI 3.2 (not supported)
 */
function resolveOpenApi32DynamicReference(_ref: string, _context: ResolutionContext): any {
  // OpenAPI 3.2 doesn't support dynamic references
  throw new Error('Dynamic references are not supported in OpenAPI 3.2');
}

/**
 * OpenAPI 3.2 strategy
 */
export const openApi32Strategy: OpenApiVersionStrategy = {
  getFeatures: getOpenApi32Features,
  resolveDynamicReference: resolveOpenApi32DynamicReference,
};

/**
 * Version strategies map for OpenAPI
 */
const versionStrategies = new Map<string, OpenApiVersionStrategy>([
  ['2.0', openApi20Strategy],
  ['3.0', openApi30Strategy],
  ['3.1', openApi31Strategy],
  ['3.2', openApi32Strategy],
]);

/**
 * Check if the handler can handle the given specification info
 */
function canHandleOpenApi(info: SpecificationInfo): boolean {
  return info.type === 'openapi';
}

/**
 * Validate OpenAPI reference
 */
function validateOpenApiReference(ref: string, _context: ResolutionContext): boolean {
  // Basic reference validation for OpenAPI
  if (!ref || typeof ref !== 'string') {
    return false;
  }

  // OpenAPI references should be valid URIs or URI references
  try {
    // Basic validation - more sophisticated validation can be added later
    return ref.length > 0;
  } catch {
    return false;
  }
}

/**
 * Get version strategy for a specific OpenAPI version
 */
function getOpenApiVersionStrategy(version: string): OpenApiVersionStrategy {
  const strategy = versionStrategies.get(version);
  if (!strategy) {
    throw new Error(`Unsupported OpenAPI version: ${version}`);
  }
  return strategy;
}

/**
 * Get features for the given OpenAPI version
 */
function getOpenApiFeatures(version: string): SpecificationFeatures {
  return getOpenApiVersionStrategy(version).getFeatures();
}

/**
 * Resolve dynamic reference (not supported in OpenAPI)
 */
function resolveOpenApiDynamicReference(ref: string, context: ResolutionContext): any {
  const strategy = getOpenApiVersionStrategy(context.specification.version);
  return strategy.resolveDynamicReference(ref, context);
}

/**
 * OpenAPI specification handler
 */
export const openApiHandler: SpecificationHandler = {
  canHandle: canHandleOpenApi,
  validateReference: validateOpenApiReference,
  getFeatures: getOpenApiFeatures,
};

/**
 * Additional utility functions for OpenAPI handler
 */
export const openApiUtils = {
  resolveDynamicReference: resolveOpenApiDynamicReference,
};

