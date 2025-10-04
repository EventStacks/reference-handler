/**
 * Specification detection and handling system
 */

// Core types
export type {
  SpecificationInfo,
  SpecificationFeatures,
  ResolutionContext,
  ReferenceResolutionResult,
  SpecificationHandler
} from './types.js';

// Detection system
export { 
  specificationDetector,
  detectSpecification,
  detectSpecificationFromContent,
  detectSpecificationFromPath,
  SpecificationDetector // Legacy class for backward compatibility
} from './detector.js';

export { 
  createSpecificationRegistry,
  SpecificationRegistry // Legacy class for backward compatibility
} from './registry.js';

// Base URI resolution
export { 
  resolveBaseUri,
  getDocumentBaseUri,
  BaseUriResolver, // Legacy class for backward compatibility
  defaultBaseUriResolver 
} from './base-uri-resolver.js';

// Dynamic reference resolution
export {
  resolveRecursiveRef,
  resolveDynamicRef,
  trackRecursiveAnchor,
  trackDynamicAnchor,
  createDynamicRefContext,
  pushDynamicRefContext,
  popDynamicRefContext,
  DynamicReferenceResolver, // Legacy class for backward compatibility
  type DynamicRefContext
} from './dynamic-ref-resolver.js';

// JSON Schema handler
export {
  jsonSchemaHandler,
  jsonSchemaUtils,
  JsonSchemaVersionStrategy,
  draft04Strategy,
  draft06Strategy,
  draft07Strategy,
  draft201909Strategy,
  draft202012Strategy
} from './handlers/json-schema.js';

// OpenAPI handler
export {
  openApiHandler,
  openApiUtils,
  OpenApiVersionStrategy,
  openApi20Strategy,
  openApi30Strategy,
  openApi31Strategy,
  openApi32Strategy
} from './handlers/openapi.js';

// AsyncAPI handler
export {
  asyncApiHandler,
  asyncApiUtils,
  AsyncApiVersionStrategy,
  asyncApi2xStrategy,
  asyncApi30Strategy
} from './handlers/asyncapi.js';

// Import handlers for internal use
import { createSpecificationRegistry } from './registry.js';
import { jsonSchemaHandler } from './handlers/json-schema.js';
import { openApiHandler } from './handlers/openapi.js';
import { asyncApiHandler } from './handlers/asyncapi.js';

/**
 * Create a default specification registry with all supported handlers
 */
export function createDefaultRegistry() {
  const registry = createSpecificationRegistry();
  
  // Register JSON Schema handler for all versions
  registry.register('json-schema', jsonSchemaHandler);
  registry.register('json-schema:draft-*', jsonSchemaHandler);

  // Register OpenAPI handler for all versions
  registry.register('openapi', openApiHandler);
  registry.register('openapi:2.0', openApiHandler);
  registry.register('openapi:3.0', openApiHandler);
  registry.register('openapi:3.1', openApiHandler);
  registry.register('openapi:3.2', openApiHandler);

  // Register AsyncAPI handler for all versions
  registry.register('asyncapi', asyncApiHandler);
  registry.register('asyncapi:2.*', asyncApiHandler);
  registry.register('asyncapi:3.0', asyncApiHandler);

  return registry;
}
