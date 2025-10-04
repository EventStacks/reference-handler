import type { ResolutionContext } from './types.js';

/**
 * Context for tracking anchors during dynamic reference resolution
 */
export interface DynamicRefContext {
  // Stack of resolution contexts for anchor resolution
  resolutionStack: ResolutionContext[];
  // Map of dynamic anchors encountered during resolution
  dynamicAnchors: Map<string, any>;
  // Map of recursive anchors encountered during resolution
  recursiveAnchors: Map<string, any>;
}

/**
 * Find the nearest schema with $recursiveAnchor: true
 */
function findNearestRecursiveAnchor(context: DynamicRefContext): any {
  // Walk up the resolution stack to find $recursiveAnchor: true
  for (let i = context.resolutionStack.length - 1; i >= 0; i--) {
    const resolutionContext = context.resolutionStack[i];
    if (resolutionContext.currentDocument && 
        resolutionContext.currentDocument.$recursiveAnchor === true) {
      return resolutionContext.currentDocument;
    }
  }
  
  throw new Error('No $recursiveAnchor found in resolution context');
}

/**
 * Find a dynamic anchor by name
 */
function findDynamicAnchor(anchorName: string, context: DynamicRefContext): any {
  // Look for the dynamic anchor in the current resolution scope
  const anchor = context.dynamicAnchors.get(anchorName);
  if (anchor) {
    return anchor;
  }
  
  throw new Error(`Dynamic anchor "${anchorName}" not found in resolution context`);
}

/**
 * Find the document root for dynamic reference resolution
 */
function findDynamicDocumentRoot(context: DynamicRefContext): any {
  if (context.resolutionStack.length > 0) {
    const rootContext = context.resolutionStack[0];
    return rootContext.currentDocument;
  }
  
  throw new Error('No document root found in resolution context');
}

/**
 * Resolve a $recursiveRef reference (JSON Schema Draft 2019-09)
 */
export function resolveRecursiveRef(ref: string, _schema: any, context: DynamicRefContext): any {
  if (ref === "#") {
    // Find the nearest enclosing schema with $recursiveAnchor: true
    return findNearestRecursiveAnchor(context);
  }
  
  // Handle other $recursiveRef patterns if needed
  throw new Error(`Unsupported $recursiveRef pattern: ${ref}`);
}

/**
 * Resolve a $dynamicRef reference (JSON Schema Draft 2020-12)
 */
export function resolveDynamicRef(ref: string, _schema: any, context: DynamicRefContext): any {
  // Parse the dynamic reference
  if (ref.startsWith("#")) {
    const anchorName = ref.substring(1);
    
    if (anchorName === "") {
      // $dynamicRef: "#" - resolve to document root with dynamic scope
      return findDynamicDocumentRoot(context);
    } else {
      // $dynamicRef: "#anchorName" - find dynamic anchor
      return findDynamicAnchor(anchorName, context);
    }
  }
  
  // Handle absolute URIs with dynamic anchors
  // This would need more complex URI parsing and resolution
  throw new Error(`Complex $dynamicRef resolution not yet implemented: ${ref}`);
}

/**
 * Track a schema with $recursiveAnchor during traversal
 */
export function trackRecursiveAnchor(schema: any, context: DynamicRefContext): void {
  if (schema.$recursiveAnchor === true) {
    context.recursiveAnchors.set('#', schema);
  }
}

/**
 * Track a schema with $dynamicAnchor during traversal
 */
export function trackDynamicAnchor(schema: any, context: DynamicRefContext): void {
  if (schema.$dynamicAnchor && typeof schema.$dynamicAnchor === 'string') {
    context.dynamicAnchors.set(schema.$dynamicAnchor, schema);
  }
}

/**
 * Create a new dynamic reference context
 */
export function createDynamicRefContext(initialResolutionContext?: ResolutionContext): DynamicRefContext {
  return {
    resolutionStack: initialResolutionContext ? [initialResolutionContext] : [],
    dynamicAnchors: new Map(),
    recursiveAnchors: new Map(),
  };
}

/**
 * Push a new resolution context onto the stack
 */
export function pushDynamicRefContext(context: DynamicRefContext, resolutionContext: ResolutionContext): void {
  context.resolutionStack.push(resolutionContext);
}

/**
 * Pop the current resolution context from the stack
 */
export function popDynamicRefContext(context: DynamicRefContext): ResolutionContext | undefined {
  return context.resolutionStack.pop();
}

/**
 * Resolver for dynamic references ($recursiveRef and $dynamicRef)
 */
export class DynamicReferenceResolver {
  /**
   * Resolve a $recursiveRef reference (JSON Schema Draft 2019-09)
   */
  resolveRecursiveRef(ref: string, schema: any, context: DynamicRefContext): any {
    return resolveRecursiveRef(ref, schema, context);
  }

  /**
   * Resolve a $dynamicRef reference (JSON Schema Draft 2020-12)
   */
  resolveDynamicRef(ref: string, schema: any, context: DynamicRefContext): any {
    return resolveDynamicRef(ref, schema, context);
  }

  /**
   * Track a schema with $recursiveAnchor during traversal
   */
  trackRecursiveAnchor(schema: any, context: DynamicRefContext): void {
    return trackRecursiveAnchor(schema, context);
  }

  /**
   * Track a schema with $dynamicAnchor during traversal
   */
  trackDynamicAnchor(schema: any, context: DynamicRefContext): void {
    return trackDynamicAnchor(schema, context);
  }

  /**
   * Create a new dynamic reference context
   */
  createContext(initialResolutionContext?: ResolutionContext): DynamicRefContext {
    return createDynamicRefContext(initialResolutionContext);
  }

  /**
   * Push a new resolution context onto the stack
   */
  pushContext(context: DynamicRefContext, resolutionContext: ResolutionContext): void {
    return pushDynamicRefContext(context, resolutionContext);
  }

  /**
   * Pop the current resolution context from the stack
   */
  popContext(context: DynamicRefContext): ResolutionContext | undefined {
    return popDynamicRefContext(context);
  }
}
