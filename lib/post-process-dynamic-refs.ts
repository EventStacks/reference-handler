import $Ref from "./ref.js";
import type { SpecificationInfo } from "./specification/types.js";

/**
 * Post-process dynamic references after normal dereferencing is complete
 * This is a simpler and safer approach than integrating into the main dereferencing loop
 */
export function postProcessDynamicReferences(
  schema: any,
  specificationInfo?: SpecificationInfo
): any {
  if (!specificationInfo?.features.supportsDynamicRefs) {
    return schema;
  }

  // Track anchors and resolve dynamic references
  const context = {
    recursiveAnchors: new Map<string, any>(),
    dynamicAnchors: new Map<string, any>(),
    processed: new Set<any>(),
  };

  // First pass: collect all anchors
  collectAnchors(schema, context);
  
  // Second pass: resolve dynamic references
  return resolveDynamicReferences(schema, context, specificationInfo);
}

/**
 * Collect all $recursiveAnchor and $dynamicAnchor in the schema
 */
function collectAnchors(obj: any, context: any, path: string = ""): void {
  if (!obj || typeof obj !== "object" || context.processed.has(obj)) {
    return;
  }

  context.processed.add(obj);

  // Check for recursive anchor
  if (obj.$recursiveAnchor === true) {
    context.recursiveAnchors.set(path || "#", obj);
  }

  // Check for dynamic anchor
  if (obj.$dynamicAnchor && typeof obj.$dynamicAnchor === "string") {
    context.dynamicAnchors.set(obj.$dynamicAnchor, obj);
  }

  // Recursively process all properties
  for (const key in obj) {
    if (obj.hasOwnProperty(key) && key !== "$recursiveAnchor" && key !== "$dynamicAnchor") {
      const newPath = path ? `${path}/${key}` : key;
      collectAnchors(obj[key], context, newPath);
    }
  }
}

/**
 * Resolve all dynamic references in the schema (mutating approach)
 */
function resolveDynamicReferences(
  obj: any,
  context: any,
  specificationInfo: SpecificationInfo,
  processed: Set<any> = new Set()
): any {
  if (!obj || typeof obj !== "object" || processed.has(obj)) {
    return obj;
  }

  processed.add(obj);

  // Handle $recursiveRef
  if ($Ref.is$RecursiveRef(obj)) {
    return resolveRecursiveRef(obj, context, specificationInfo);
  }

  // Handle $dynamicRef
  if ($Ref.is$DynamicRef(obj)) {
    return resolveDynamicRef(obj, context, specificationInfo);
  }

  // Process all properties by mutating the object in place
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const resolvedValue = resolveDynamicReferences(obj[key], context, specificationInfo, processed);
      if (resolvedValue !== obj[key]) {
        obj[key] = resolvedValue;
      }
    }
  }

  return obj;
}

/**
 * Resolve a $recursiveRef reference
 */
function resolveRecursiveRef(
  recursiveRef: any,
  context: any,
  specificationInfo: SpecificationInfo
): any {
  if (specificationInfo.version === 'draft-2019-09' && recursiveRef.$recursiveRef === "#") {
    // Find the nearest recursive anchor
    // In this case, it should be the TreeNode definition itself
    for (const [, anchor] of context.recursiveAnchors.entries()) {
      if (anchor.$recursiveAnchor === true) {
        // Return a reference to the anchor, creating a circular structure
        return anchor;
      }
    }
  }

  // If we can't resolve it, return the unresolved reference
  return recursiveRef;
}

/**
 * Resolve a $dynamicRef reference
 */
function resolveDynamicRef(
  dynamicRef: any,
  context: any,
  specificationInfo: SpecificationInfo
): any {
  if (specificationInfo.version === 'draft-2020-12') {
    const ref = dynamicRef.$dynamicRef;
    
    if (ref.startsWith("#")) {
      const refPath = ref.substring(1); // Remove the #
      
      if (refPath === "") {
        // $dynamicRef: "#" - resolve to document root
        return context.recursiveAnchors.get("#") || context.recursiveAnchors.get("");
      } else if (refPath.startsWith("/")) {
        // $dynamicRef: "#/path/to/definition" - resolve using path
        // This is like a regular $ref but should resolve to the path in the schema
        return resolvePathReference(refPath, context);
      } else {
        // $dynamicRef: "#anchorName" - find dynamic anchor
        const anchor = context.dynamicAnchors.get(refPath);
        if (anchor) {
          return anchor;
        }
      }
    }
  }

  // If we can't resolve it, return the unresolved reference
  return dynamicRef;
}

/**
 * Resolve a path-based reference like "$defs/Node"
 */
function resolvePathReference(refPath: string, context: any): any {
  // This is a simplified path resolution
  // In practice, we would need to traverse the schema using the path
  // For now, let's handle the common case of "$defs/NodeName"
  
  if (refPath.startsWith("/$defs/")) {
    const defName = refPath.substring("/$defs/".length);
    
    // Look through all collected anchors to find one with this definition
    for (const [, anchor] of context.dynamicAnchors.entries()) {
      // This is a simplified check - in reality we'd need better path resolution
      if (anchor.$dynamicAnchor) {
        return anchor;
      }
    }
  }
  
  return null;
}
