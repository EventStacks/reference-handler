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
export { SpecificationDetector } from './detector.js';
export { SpecificationRegistry } from './registry.js';

// JSON Schema handler
export {
  JsonSchemaHandler,
  JsonSchemaVersionStrategy,
  Draft04Strategy,
  Draft06Strategy,
  Draft07Strategy,
  Draft201909Strategy,
  Draft202012Strategy
} from './handlers/json-schema.js';

// Import classes for internal use
import { SpecificationRegistry } from './registry.js';
import { JsonSchemaHandler } from './handlers/json-schema.js';

/**
 * Create a default specification registry with JSON Schema support
 */
export function createDefaultRegistry(): SpecificationRegistry {
  const registry = new SpecificationRegistry();
  const jsonSchemaHandler = new JsonSchemaHandler();
  
  // Register JSON Schema handler for all versions
  registry.register('json-schema', jsonSchemaHandler);
  registry.register('json-schema:draft-*', jsonSchemaHandler);
  
  return registry;
}
