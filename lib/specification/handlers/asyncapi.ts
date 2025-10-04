import type { SpecificationInfo, SpecificationHandler, SpecificationFeatures, ResolutionContext } from '../types.js';

/**
 * AsyncAPI version strategy type
 */
export interface AsyncApiVersionStrategy {
  getFeatures(): SpecificationFeatures;
  resolveDynamicReference(ref: string, context: ResolutionContext): any;
}

/**
 * Get features for AsyncAPI 2.x versions (2.0 - 2.6)
 */
function getAsyncApi2xFeatures(): SpecificationFeatures {
  return {
    supportsAdjacentKeywords: true, // AsyncAPI 2.x supports reference extensions
    supportsDynamicRefs: false,
    supportsMultiFormat: true, // Supports multiple message formats
    baseUriStrategy: 'document', // Uses document location for base URI
    definitionsKeyword: 'components/schemas', // Uses components/schemas like OpenAPI 3.x
    referenceExtensions: ['description', 'summary'], // Supports these in $ref objects
  };
}

/**
 * Resolve dynamic reference for AsyncAPI 2.x (not supported)
 */
function resolveAsyncApi2xDynamicReference(_ref: string, _context: ResolutionContext): any {
  // AsyncAPI 2.x doesn't support dynamic references
  throw new Error('Dynamic references are not supported in AsyncAPI 2.x');
}

/**
 * AsyncAPI 2.x strategy (2.0 - 2.6)
 */
export const asyncApi2xStrategy: AsyncApiVersionStrategy = {
  getFeatures: getAsyncApi2xFeatures,
  resolveDynamicReference: resolveAsyncApi2xDynamicReference,
};

/**
 * Get features for AsyncAPI 3.0
 */
function getAsyncApi30Features(): SpecificationFeatures {
  return {
    supportsAdjacentKeywords: true, // AsyncAPI 3.0 supports reference extensions
    supportsDynamicRefs: false, // AsyncAPI 3.0 doesn't use JSON Schema dynamic refs
    supportsMultiFormat: true, // Enhanced support for multiple message formats
    baseUriStrategy: 'document', // Uses document location for base URI
    definitionsKeyword: 'components/schemas', // Uses components/schemas
    referenceExtensions: ['description', 'summary'], // Enhanced reference extensions
  };
}

/**
 * Resolve dynamic reference for AsyncAPI 3.0 (not supported)
 */
function resolveAsyncApi30DynamicReference(_ref: string, _context: ResolutionContext): any {
  // AsyncAPI 3.0 doesn't support dynamic references
  throw new Error('Dynamic references are not supported in AsyncAPI 3.0');
}

/**
 * AsyncAPI 3.0 strategy
 */
export const asyncApi30Strategy: AsyncApiVersionStrategy = {
  getFeatures: getAsyncApi30Features,
  resolveDynamicReference: resolveAsyncApi30DynamicReference,
};

/**
 * Version strategies map for AsyncAPI
 */
const versionStrategies = new Map<string, AsyncApiVersionStrategy>([
  // AsyncAPI 2.x versions (all use the same strategy)
  ['2.0', asyncApi2xStrategy],
  ['2.1', asyncApi2xStrategy],
  ['2.2', asyncApi2xStrategy],
  ['2.3', asyncApi2xStrategy],
  ['2.4', asyncApi2xStrategy],
  ['2.5', asyncApi2xStrategy],
  ['2.6', asyncApi2xStrategy],
  // AsyncAPI 3.0
  ['3.0', asyncApi30Strategy],
]);

/**
 * Check if the handler can handle the given specification info
 */
function canHandleAsyncApi(info: SpecificationInfo): boolean {
  return info.type === 'asyncapi';
}

/**
 * Validate AsyncAPI reference
 */
function validateAsyncApiReference(ref: string, _context: ResolutionContext): boolean {
  // Basic reference validation for AsyncAPI
  if (!ref || typeof ref !== 'string') {
    return false;
  }

  // AsyncAPI references should be valid URIs or URI references
  try {
    // Basic validation - more sophisticated validation can be added later
    return ref.length > 0;
  } catch {
    return false;
  }
}

/**
 * Get version strategy for a specific AsyncAPI version
 */
function getAsyncApiVersionStrategy(version: string): AsyncApiVersionStrategy {
  const strategy = versionStrategies.get(version);
  if (!strategy) {
    // For unknown 2.x versions, default to 2.x strategy
    if (version.startsWith('2.')) {
      return versionStrategies.get('2.0')!;
    }
    throw new Error(`Unsupported AsyncAPI version: ${version}`);
  }
  return strategy;
}

/**
 * Get features for the given AsyncAPI version
 */
function getAsyncApiFeatures(version: string): SpecificationFeatures {
  return getAsyncApiVersionStrategy(version).getFeatures();
}

/**
 * Resolve dynamic reference (not supported in AsyncAPI)
 */
function resolveAsyncApiDynamicReference(ref: string, context: ResolutionContext): any {
  const strategy = getAsyncApiVersionStrategy(context.specification.version);
  return strategy.resolveDynamicReference(ref, context);
}

/**
 * AsyncAPI specification handler
 */
export const asyncApiHandler: SpecificationHandler = {
  canHandle: canHandleAsyncApi,
  validateReference: validateAsyncApiReference,
  getFeatures: getAsyncApiFeatures,
};

/**
 * Additional utility functions for AsyncAPI handler
 */
export const asyncApiUtils = {
  resolveDynamicReference: resolveAsyncApiDynamicReference,
};

