/**
 * Specification-aware reference handling
 * 
 * This module exports all the specification context functionality
 * for context-aware reference resolution.
 */

export * from './context.js';
export * from './detection.js';
export * from './capabilities.js';

// Re-export key types and functions for convenience
export {
  SpecificationType,
  JsonSchemaDraft,
  OpenApiVersion,
  AsyncApiVersion,
  type SpecificationContext,
  type JsonSchemaContext,
  type OpenApiContext,
  type AsyncApiContext,
  type ReferenceCapabilities,
  ContextStack
} from './context.js';

export {
  detectSpecification,
  detectAsyncApi,
  detectOpenApi,
  detectJsonSchema,
  detectNestedContext
} from './detection.js';

export {
  getReferenceCapabilities,
  isValidReference,
  getResolutionStrategy,
  getComponentPathPatterns
} from './capabilities.js';
