/**
 * Context-aware reference resolver
 * 
 * This module provides context-aware reference resolution that understands
 * different specification types and their reference resolution rules.
 */

import {
  SpecificationContext,
  SpecificationType,
  ContextStack,
  detectSpecification,
  detectNestedContext,
  getReferenceCapabilities,
  isValidReference,
  getResolutionStrategy
} from './specification/index.js';
import type { ParserOptions } from './options.js';
import type $Refs from './refs.js';
import * as url from './util/url.js';

/**
 * Context-aware reference resolution state
 */
export interface ContextAwareState<S extends object = any, O extends ParserOptions<S> = ParserOptions<S>> {
  /** Current context stack */
  contextStack: ContextStack;
  
  /** Reference to the $Refs instance */
  $refs: $Refs<S, O>;
  
  /** Parser options */
  options: O;
  
  /** Cache of detected contexts by path */
  contextCache: Map<string, SpecificationContext>;
}

/**
 * Initialize context-aware resolution state
 */
export function initializeContextAwareState<S extends object, O extends ParserOptions<S>>(
  $refs: $Refs<S, O>,
  options: O
): ContextAwareState<S, O> {
  return {
    contextStack: new ContextStack(),
    $refs,
    options,
    contextCache: new Map()
  };
}

/**
 * Resolve a reference with context awareness
 */
export async function resolveReferenceWithContext<S extends object, O extends ParserOptions<S>>(
  ref: string,
  baseUrl: string,
  state: ContextAwareState<S, O>,
  documentPath: string[] = []
): Promise<any> {
  // Get or detect the current context
  const context = getCurrentContext(baseUrl, state, documentPath);
  
  // Validate the reference in the current context
  if (!isValidReference(ref, context)) {
    throw new Error(`Invalid reference "${ref}" in ${context.type} ${context.version} context`);
  }
  
  // Get resolution strategy for this context
  const strategy = getResolutionStrategy(context);
  const capabilities = getReferenceCapabilities(context);
  
  // Resolve the reference based on context-specific rules
  const resolvedUrl = resolveUrlWithContext(ref, baseUrl, context);
  
  // Check if we already have this reference resolved
  const existingRef = state.$refs._$refs[resolvedUrl];
  if (existingRef) {
    return existingRef.value;
  }
  
  // Handle external vs internal references
  if (isExternalReference(ref, resolvedUrl, baseUrl)) {
    if (!strategy.resolveExternal) {
      throw new Error(`External references not supported in ${context.type} ${context.version} context`);
    }
    return resolveExternalReferenceWithContext(resolvedUrl, state, context);
  } else {
    return resolveInternalReferenceWithContext(ref, resolvedUrl, state, context);
  }
}

/**
 * Get the current context for a document path
 */
function getCurrentContext<S extends object, O extends ParserOptions<S>>(
  baseUrl: string,
  state: ContextAwareState<S, O>,
  documentPath: string[]
): SpecificationContext {
  const pathKey = `${baseUrl}#${documentPath.join('/')}`;
  
  // Check cache first
  const cached = state.contextCache.get(pathKey);
  if (cached) {
    return cached;
  }
  
  // Get the document at the base URL
  const $ref = state.$refs._$refs[url.stripHash(baseUrl)];
  if (!$ref || !$ref.value) {
    // Default to unknown context if we can't find the document
    const unknownContext: SpecificationContext = {
      type: SpecificationType.UNKNOWN,
      version: 'unknown',
      path: [...documentPath]
    };
    state.contextCache.set(pathKey, unknownContext);
    return unknownContext;
  }
  
  // Navigate to the specific part of the document
  let currentDoc = $ref.value;
  let currentPath: string[] = [];
  
  for (const segment of documentPath) {
    if (currentDoc && typeof currentDoc === 'object' && segment in currentDoc) {
      currentDoc = currentDoc[segment];
      currentPath.push(segment);
    } else {
      break;
    }
  }
  
  // Detect context at this location
  let context = detectSpecification(currentDoc, currentPath);
  
  // Check for nested contexts (e.g., JSON Schema in AsyncAPI)
  const currentContext = state.contextStack.current();
  if (currentContext) {
    const nestedContext = detectNestedContext(currentDoc, currentContext, currentPath);
    if (nestedContext) {
      context = nestedContext;
    }
  }
  
  // Cache the result
  state.contextCache.set(pathKey, context);
  
  return context;
}

/**
 * Resolve URL with context-specific base URI rules
 */
function resolveUrlWithContext(
  ref: string,
  baseUrl: string,
  context: SpecificationContext
): string {
  const capabilities = getReferenceCapabilities(context);
  
  // Handle different base URI strategies
  switch (capabilities.baseUriStrategy) {
    case 'self-field':
      // OpenAPI 3.2 $self field takes precedence
      if (context.baseUri) {
        return url.resolve(context.baseUri, ref);
      }
      break;
    
    case 'id-based':
      // JSON Schema $id or OpenAPI 3.1 schema $id
      if (context.baseUri) {
        return url.resolve(context.baseUri, ref);
      }
      break;
    
    case 'server':
      // OpenAPI 3.0 server URLs
      if (context.baseUri) {
        return url.resolve(context.baseUri, ref);
      }
      break;
    
    case 'document':
    default:
      // Default document-based resolution
      break;
  }
  
  // Fall back to standard URL resolution
  return url.resolve(baseUrl, ref);
}

/**
 * Check if a reference is external
 */
function isExternalReference(ref: string, resolvedUrl: string, baseUrl: string): boolean {
  // If the reference contains a protocol, it's external
  if (ref.includes('://')) {
    return true;
  }
  
  // If the resolved URL is different from the base URL (excluding fragment), it's external
  const resolvedBase = url.stripHash(resolvedUrl);
  const currentBase = url.stripHash(baseUrl);
  
  return resolvedBase !== currentBase;
}

/**
 * Resolve external reference with context awareness
 */
async function resolveExternalReferenceWithContext<S extends object, O extends ParserOptions<S>>(
  resolvedUrl: string,
  state: ContextAwareState<S, O>,
  context: SpecificationContext
): Promise<any> {
  // This would integrate with the existing external resolution logic
  // but with context-aware validation and processing
  
  const baseUrl = url.stripHash(resolvedUrl);
  const fragment = url.getHash(resolvedUrl);
  
  // Load the external document if not already loaded
  let $ref = state.$refs._$refs[baseUrl];
  if (!$ref) {
    // This would trigger the existing external resolution process
    // but we need to detect the context of the external document
    throw new Error(`External document not loaded: ${baseUrl}`);
  }
  
  // If there's a fragment, resolve it within the external document
  if (fragment) {
    return resolveFragmentWithContext(fragment, $ref.value, state, context);
  }
  
  return $ref.value;
}

/**
 * Resolve internal reference with context awareness
 */
function resolveInternalReferenceWithContext<S extends object, O extends ParserOptions<S>>(
  ref: string,
  resolvedUrl: string,
  state: ContextAwareState<S, O>,
  context: SpecificationContext
): any {
  const fragment = url.getHash(resolvedUrl);
  if (!fragment) {
    return null;
  }
  
  const baseUrl = url.stripHash(resolvedUrl);
  const $ref = state.$refs._$refs[baseUrl];
  if (!$ref || !$ref.value) {
    throw new Error(`Document not found: ${baseUrl}`);
  }
  
  return resolveFragmentWithContext(fragment, $ref.value, state, context);
}

/**
 * Resolve fragment with context awareness
 */
function resolveFragmentWithContext<S extends object, O extends ParserOptions<S>>(
  fragment: string,
  document: any,
  state: ContextAwareState<S, O>,
  context: SpecificationContext
): any {
  // Remove the # prefix
  const pointer = fragment.startsWith('#') ? fragment.slice(1) : fragment;
  
  if (!pointer) {
    return document;
  }
  
  // Handle anchor references (JSON Schema 2019-09+, OpenAPI 3.1+)
  const capabilities = getReferenceCapabilities(context);
  if (capabilities.supportsAnchors && !pointer.startsWith('/')) {
    return resolveAnchorReference(pointer, document, context);
  }
  
  // Handle JSON Pointer references
  return resolveJsonPointer(pointer, document, state, context);
}

/**
 * Resolve anchor reference (JSON Schema $anchor, OpenAPI 3.1+ anchors)
 */
function resolveAnchorReference(
  anchor: string,
  document: any,
  context: SpecificationContext
): any {
  // This would implement anchor resolution logic
  // For now, throw an error as this is advanced functionality
  throw new Error(`Anchor references not yet implemented: ${anchor}`);
}

/**
 * Resolve JSON Pointer with context awareness
 */
function resolveJsonPointer<S extends object, O extends ParserOptions<S>>(
  pointer: string,
  document: any,
  state: ContextAwareState<S, O>,
  context: SpecificationContext
): any {
  if (!pointer.startsWith('/')) {
    throw new Error(`Invalid JSON Pointer: ${pointer}`);
  }
  
  const segments = pointer.split('/').slice(1); // Remove empty first element
  let current = document;
  const currentPath: string[] = [];
  
  for (const segment of segments) {
    const decodedSegment = decodeURIComponent(segment.replace(/~1/g, '/').replace(/~0/g, '~'));
    currentPath.push(decodedSegment);
    
    if (current === null || current === undefined) {
      throw new Error(`Cannot resolve pointer ${pointer}: null/undefined at ${currentPath.join('/')}`);
    }
    
    if (Array.isArray(current)) {
      const index = parseInt(decodedSegment, 10);
      if (isNaN(index) || index < 0 || index >= current.length) {
        throw new Error(`Invalid array index in pointer ${pointer}: ${decodedSegment}`);
      }
      current = current[index];
    } else if (typeof current === 'object') {
      if (!(decodedSegment in current)) {
        throw new Error(`Property not found in pointer ${pointer}: ${decodedSegment}`);
      }
      current = current[decodedSegment];
      
      // Check for context changes when traversing into nested objects
      const nestedContext = detectNestedContext(current, context, currentPath);
      if (nestedContext) {
        // Push new context onto stack for nested resolution
        state.contextStack.push(nestedContext);
      }
    } else {
      throw new Error(`Cannot resolve pointer ${pointer}: ${decodedSegment} on non-object`);
    }
  }
  
  return current;
}

/**
 * Update context stack when entering/exiting document sections
 */
export function updateContextStack<S extends object, O extends ParserOptions<S>>(
  state: ContextAwareState<S, O>,
  documentPath: string[],
  baseUrl: string
): void {
  const newContext = getCurrentContext(baseUrl, state, documentPath);
  
  // Check if we need to update the context stack
  const currentContext = state.contextStack.current();
  if (!currentContext || !contextsEqual(currentContext, newContext)) {
    // Clear stack and push new context
    state.contextStack.clear();
    state.contextStack.push(newContext);
  }
}

/**
 * Check if two contexts are equal
 */
function contextsEqual(a: SpecificationContext, b: SpecificationContext): boolean {
  return (
    a.type === b.type &&
    a.version === b.version &&
    a.path.join('/') === b.path.join('/')
  );
}
