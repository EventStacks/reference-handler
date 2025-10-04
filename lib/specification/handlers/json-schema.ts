import type { SpecificationInfo, SpecificationHandler, SpecificationFeatures, ResolutionContext } from '../types.js';
import { createDynamicRefContext, resolveRecursiveRef, resolveDynamicRef, type DynamicRefContext } from '../dynamic-ref-resolver.js';

/**
 * JSON Schema version strategy interface
 */
export interface JsonSchemaVersionStrategy {
  resolveBaseUri(schema: any, context: ResolutionContext): string;
  shouldProcessAdjacentKeywords(): boolean;
  getDefinitionsKeyword(): 'definitions' | '$defs';
  resolveDynamicReference(ref: string, context: ResolutionContext): any;
}

/**
 * Resolve base URI for Draft 04
 */
function resolveDraft04BaseUri(schema: any, context: ResolutionContext): string {
  // Use 'id' field if present, otherwise document location
  return schema.id || context.baseUri;
}

/**
 * Check if Draft 04 should process adjacent keywords
 */
function shouldDraft04ProcessAdjacentKeywords(): boolean {
  return false; // Draft 04 ignores adjacent keywords
}

/**
 * Get definitions keyword for Draft 04
 */
function getDraft04DefinitionsKeyword(): 'definitions' {
  return 'definitions';
}

/**
 * Resolve dynamic reference for Draft 04 (not supported)
 */
function resolveDraft04DynamicReference(_ref: string, _context: ResolutionContext): any {
  // Draft 04 doesn't support dynamic references
  throw new Error('Dynamic references are not supported in JSON Schema Draft 04');
}

/**
 * JSON Schema Draft 04 strategy
 */
export const draft04Strategy: JsonSchemaVersionStrategy = {
  resolveBaseUri: resolveDraft04BaseUri,
  shouldProcessAdjacentKeywords: shouldDraft04ProcessAdjacentKeywords,
  getDefinitionsKeyword: getDraft04DefinitionsKeyword,
  resolveDynamicReference: resolveDraft04DynamicReference,
};

/**
 * Resolve base URI for Draft 06
 */
function resolveDraft06BaseUri(schema: any, context: ResolutionContext): string {
  // Use '$id' field if present, otherwise document location
  return schema.$id || context.baseUri;
}

/**
 * Check if Draft 06 should process adjacent keywords
 */
function shouldDraft06ProcessAdjacentKeywords(): boolean {
  return false; // Draft 06 ignores adjacent keywords
}

/**
 * Get definitions keyword for Draft 06
 */
function getDraft06DefinitionsKeyword(): 'definitions' {
  return 'definitions';
}

/**
 * Resolve dynamic reference for Draft 06 (not supported)
 */
function resolveDraft06DynamicReference(_ref: string, _context: ResolutionContext): any {
  // Draft 06 doesn't support dynamic references
  throw new Error('Dynamic references are not supported in JSON Schema Draft 06');
}

/**
 * JSON Schema Draft 06 strategy
 */
export const draft06Strategy: JsonSchemaVersionStrategy = {
  resolveBaseUri: resolveDraft06BaseUri,
  shouldProcessAdjacentKeywords: shouldDraft06ProcessAdjacentKeywords,
  getDefinitionsKeyword: getDraft06DefinitionsKeyword,
  resolveDynamicReference: resolveDraft06DynamicReference,
};

/**
 * Resolve base URI for Draft 07
 */
function resolveDraft07BaseUri(schema: any, context: ResolutionContext): string {
  // Use '$id' field if present, otherwise document location
  return schema.$id || context.baseUri;
}

/**
 * Check if Draft 07 should process adjacent keywords
 */
function shouldDraft07ProcessAdjacentKeywords(): boolean {
  return false; // Draft 07 ignores adjacent keywords
}

/**
 * Get definitions keyword for Draft 07
 */
function getDraft07DefinitionsKeyword(): 'definitions' {
  return 'definitions';
}

/**
 * Resolve dynamic reference for Draft 07 (not supported)
 */
function resolveDraft07DynamicReference(_ref: string, _context: ResolutionContext): any {
  // Draft 07 doesn't support dynamic references
  throw new Error('Dynamic references are not supported in JSON Schema Draft 07');
}

/**
 * JSON Schema Draft 07 strategy
 */
export const draft07Strategy: JsonSchemaVersionStrategy = {
  resolveBaseUri: resolveDraft07BaseUri,
  shouldProcessAdjacentKeywords: shouldDraft07ProcessAdjacentKeywords,
  getDefinitionsKeyword: getDraft07DefinitionsKeyword,
  resolveDynamicReference: resolveDraft07DynamicReference,
};

/**
 * Resolve base URI for Draft 2019-09
 */
function resolveDraft201909BaseUri(schema: any, context: ResolutionContext): string {
  // Use '$id' field if present, otherwise document location
  return schema.$id || context.baseUri;
}

/**
 * Check if Draft 2019-09 should process adjacent keywords
 */
function shouldDraft201909ProcessAdjacentKeywords(): boolean {
  return true; // Draft 2019-09 processes adjacent keywords
}

/**
 * Get definitions keyword for Draft 2019-09
 */
function getDraft201909DefinitionsKeyword(): '$defs' {
  return '$defs';
}

/**
 * Resolve recursive reference for Draft 2019-09
 */
function resolveRecursiveRefForDraft201909(ref: string, context: ResolutionContext): any {
  // For Draft 2019-09, we need to implement $recursiveRef resolution
  // This is a simplified implementation that will be enhanced when integrated with the dereferencing process
  const dynamicContext = createDynamicRefContext(context);
  
  try {
    return resolveRecursiveRef(ref, context.currentDocument, dynamicContext);
  } catch (error) {
    // For now, return the unresolved reference to avoid breaking the dereferencing process
    // This will be properly integrated later
    return { $recursiveRef: ref };
  }
}

/**
 * Resolve dynamic reference for Draft 2019-09
 */
function resolveDraft201909DynamicReference(ref: string, context: ResolutionContext): any {
  // Implement $recursiveRef resolution logic
  return resolveRecursiveRefForDraft201909(ref, context);
}

/**
 * JSON Schema Draft 2019-09 strategy
 */
export const draft201909Strategy: JsonSchemaVersionStrategy = {
  resolveBaseUri: resolveDraft201909BaseUri,
  shouldProcessAdjacentKeywords: shouldDraft201909ProcessAdjacentKeywords,
  getDefinitionsKeyword: getDraft201909DefinitionsKeyword,
  resolveDynamicReference: resolveDraft201909DynamicReference,
};

/**
 * Resolve ID with fragment restrictions for Draft 2020-12
 */
function resolveIdWithFragmentRestrictions(id: string | undefined, context: ResolutionContext): string {
  if (!id) {
    return context.baseUri;
  }

  // TODO: Implement proper $id resolution with fragment restrictions
  // Draft 2020-12 has specific rules about how fragments in $id are handled
  return id;
}

/**
 * Resolve base URI for Draft 2020-12
 */
function resolveDraft202012BaseUri(schema: any, context: ResolutionContext): string {
  // Use $id field with fragment restrictions
  return resolveIdWithFragmentRestrictions(schema.$id, context);
}

/**
 * Check if Draft 2020-12 should process adjacent keywords
 */
function shouldDraft202012ProcessAdjacentKeywords(): boolean {
  return true; // Draft 2020-12 processes adjacent keywords
}

/**
 * Get definitions keyword for Draft 2020-12
 */
function getDraft202012DefinitionsKeyword(): '$defs' {
  return '$defs';
}

/**
 * Resolve dynamic reference for Draft 2020-12
 */
function resolveDynamicRefForDraft202012(ref: string, context: ResolutionContext): any {
  // For Draft 2020-12, we need to implement $dynamicRef resolution
  // This is a simplified implementation that will be enhanced when integrated with the dereferencing process
  const dynamicContext = createDynamicRefContext(context);
  
  try {
    return resolveDynamicRef(ref, context.currentDocument, dynamicContext);
  } catch (error) {
    // For now, return the unresolved reference to avoid breaking the dereferencing process
    // This will be properly integrated later
    return { $dynamicRef: ref };
  }
}

/**
 * Resolve dynamic reference for Draft 2020-12
 */
function resolveDraft202012DynamicReference(ref: string, context: ResolutionContext): any {
  // Implement $dynamicRef resolution logic
  return resolveDynamicRefForDraft202012(ref, context);
}

/**
 * JSON Schema Draft 2020-12 strategy
 */
export const draft202012Strategy: JsonSchemaVersionStrategy = {
  resolveBaseUri: resolveDraft202012BaseUri,
  shouldProcessAdjacentKeywords: shouldDraft202012ProcessAdjacentKeywords,
  getDefinitionsKeyword: getDraft202012DefinitionsKeyword,
  resolveDynamicReference: resolveDraft202012DynamicReference,
};

/**
 * Version strategies map for JSON Schema
 */
const versionStrategies = new Map<string, JsonSchemaVersionStrategy>([
  // Register version strategies
  ['draft-04', draft04Strategy],
  ['draft-05', draft04Strategy], // Same as Draft 04
  ['draft-06', draft06Strategy],
  ['draft-07', draft07Strategy],
  ['draft-2019-09', draft201909Strategy],
  ['draft-2020-12', draft202012Strategy],
]);

/**
 * Check if the handler can handle the given specification info
 */
function canHandleJsonSchema(info: SpecificationInfo): boolean {
  return info.type === 'json-schema';
}

/**
 * Get features for a JSON Schema version
 */
function getJsonSchemaFeatures(version: string): SpecificationFeatures {
  // Return features based on version
  switch (version) {
    case 'draft-04':
    case 'draft-05':
      return {
        supportsAdjacentKeywords: false,
        supportsDynamicRefs: false,
        supportsMultiFormat: false,
        baseUriStrategy: 'id',
        referenceExtensions: [],
        definitionsKeyword: 'definitions'
      };

    case 'draft-06':
    case 'draft-07':
      return {
        supportsAdjacentKeywords: false,
        supportsDynamicRefs: false,
        supportsMultiFormat: false,
        baseUriStrategy: 'id',
        referenceExtensions: [],
        definitionsKeyword: 'definitions'
      };

    case 'draft-2019-09':
      return {
        supportsAdjacentKeywords: true,
        supportsDynamicRefs: true,
        supportsMultiFormat: false,
        baseUriStrategy: 'id',
        referenceExtensions: [],
        definitionsKeyword: '$defs'
      };

    case 'draft-2020-12':
      return {
        supportsAdjacentKeywords: true,
        supportsDynamicRefs: true,
        supportsMultiFormat: false,
        baseUriStrategy: 'id',
        referenceExtensions: [],
        definitionsKeyword: '$defs'
      };

    default:
      return getJsonSchemaFeatures('draft-07'); // Default fallback
  }
}

/**
 * Validate JSON Schema reference
 */
function validateJsonSchemaReference(ref: string, _context: ResolutionContext): boolean {
  // Basic reference validation
  if (!ref || typeof ref !== 'string') {
    return false;
  }

  // JSON Schema references should be valid URIs or URI references
  try {
    // Basic validation - more sophisticated validation can be added later
    return ref.length > 0;
  } catch {
    return false;
  }
}

/**
 * Get version strategy for a specific JSON Schema version
 */
function getJsonSchemaVersionStrategy(version: string): JsonSchemaVersionStrategy {
  const strategy = versionStrategies.get(version);
  if (!strategy) {
    // Default to Draft 07 strategy
    return versionStrategies.get('draft-07')!;
  }
  return strategy;
}

/**
 * Resolve base URI for a schema using version-specific strategy
 */
function resolveJsonSchemaBaseUri(schema: any, context: ResolutionContext): string {
  const strategy = getJsonSchemaVersionStrategy(context.specification.version);
  return strategy.resolveBaseUri(schema, context);
}

/**
 * Check if adjacent keywords should be processed
 */
function shouldJsonSchemaProcessAdjacentKeywords(version: string): boolean {
  const strategy = getJsonSchemaVersionStrategy(version);
  return strategy.shouldProcessAdjacentKeywords();
}

/**
 * Get the definitions keyword for this version
 */
function getJsonSchemaDefinitionsKeyword(version: string): 'definitions' | '$defs' {
  const strategy = getJsonSchemaVersionStrategy(version);
  return strategy.getDefinitionsKeyword();
}

/**
 * Resolve dynamic reference for JSON Schema
 */
function resolveJsonSchemaDynamicReference(ref: string, context: ResolutionContext): any {
  const strategy = getJsonSchemaVersionStrategy(context.specification.version);
  return strategy.resolveDynamicReference(ref, context);
}

/**
 * JSON Schema specification handler
 */
export const jsonSchemaHandler: SpecificationHandler = {
  canHandle: canHandleJsonSchema,
  validateReference: validateJsonSchemaReference,
  getFeatures: getJsonSchemaFeatures,
};

/**
 * Additional utility functions for JSON Schema handler
 */
export const jsonSchemaUtils = {
  getVersionStrategy: getJsonSchemaVersionStrategy,
  resolveBaseUri: resolveJsonSchemaBaseUri,
  shouldProcessAdjacentKeywords: shouldJsonSchemaProcessAdjacentKeywords,
  getDefinitionsKeyword: getJsonSchemaDefinitionsKeyword,
  resolveDynamicReference: resolveJsonSchemaDynamicReference,
};
