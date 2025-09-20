import type { SpecificationInfo, SpecificationHandler, SpecificationFeatures, ResolutionContext } from '../types.js';

/**
 * Abstract base class for JSON Schema version strategies
 */
export abstract class JsonSchemaVersionStrategy {
  abstract resolveBaseUri(schema: any, context: ResolutionContext): string;
  abstract shouldProcessAdjacentKeywords(): boolean;
  abstract getDefinitionsKeyword(): 'definitions' | '$defs';
  abstract resolveDynamicReference?(ref: string, context: ResolutionContext): any;
}

/**
 * JSON Schema Draft 04 strategy
 */
export class Draft04Strategy extends JsonSchemaVersionStrategy {
  resolveBaseUri(schema: any, context: ResolutionContext): string {
    // Use 'id' field if present, otherwise document location
    return schema.id || context.baseUri;
  }

  shouldProcessAdjacentKeywords(): boolean {
    return false; // Draft 04 ignores adjacent keywords
  }

  getDefinitionsKeyword(): 'definitions' {
    return 'definitions';
  }
}

/**
 * JSON Schema Draft 06 strategy
 */
export class Draft06Strategy extends JsonSchemaVersionStrategy {
  resolveBaseUri(schema: any, context: ResolutionContext): string {
    // Use '$id' field if present, otherwise document location
    return schema.$id || context.baseUri;
  }

  shouldProcessAdjacentKeywords(): boolean {
    return false; // Draft 06 ignores adjacent keywords
  }

  getDefinitionsKeyword(): 'definitions' {
    return 'definitions';
  }
}

/**
 * JSON Schema Draft 07 strategy
 */
export class Draft07Strategy extends JsonSchemaVersionStrategy {
  resolveBaseUri(schema: any, context: ResolutionContext): string {
    // Use '$id' field if present, otherwise document location
    return schema.$id || context.baseUri;
  }

  shouldProcessAdjacentKeywords(): boolean {
    return false; // Draft 07 ignores adjacent keywords
  }

  getDefinitionsKeyword(): 'definitions' {
    return 'definitions';
  }
}

/**
 * JSON Schema Draft 2019-09 strategy
 */
export class Draft201909Strategy extends JsonSchemaVersionStrategy {
  resolveBaseUri(schema: any, context: ResolutionContext): string {
    // Use '$id' field if present, otherwise document location
    return schema.$id || context.baseUri;
  }

  shouldProcessAdjacentKeywords(): boolean {
    return true; // Draft 2019-09 processes adjacent keywords
  }

  getDefinitionsKeyword(): '$defs' {
    return '$defs';
  }

  resolveDynamicReference(ref: string, context: ResolutionContext): any {
    // Implement $recursiveRef resolution logic
    return this.resolveRecursiveRef(ref, context);
  }

  private resolveRecursiveRef(ref: string, context: ResolutionContext): any {
    // TODO: Implement $recursiveRef resolution
    // This is a complex feature that requires walking up the resolution context
    // to find the nearest $recursiveAnchor
    throw new Error('$recursiveRef resolution not yet implemented');
  }
}

/**
 * JSON Schema Draft 2020-12 strategy
 */
export class Draft202012Strategy extends JsonSchemaVersionStrategy {
  resolveBaseUri(schema: any, context: ResolutionContext): string {
    // Use $id field with fragment restrictions
    return this.resolveIdWithFragmentRestrictions(schema.$id, context);
  }

  shouldProcessAdjacentKeywords(): boolean {
    return true; // Draft 2020-12 processes adjacent keywords
  }

  getDefinitionsKeyword(): '$defs' {
    return '$defs';
  }

  resolveDynamicReference(ref: string, context: ResolutionContext): any {
    // Implement $dynamicRef resolution logic
    return this.resolveDynamicRef(ref, context);
  }

  private resolveIdWithFragmentRestrictions(id: string | undefined, context: ResolutionContext): string {
    if (!id) {
      return context.baseUri;
    }

    // TODO: Implement proper $id resolution with fragment restrictions
    // Draft 2020-12 has specific rules about how fragments in $id are handled
    return id;
  }

  private resolveDynamicRef(ref: string, context: ResolutionContext): any {
    // TODO: Implement $dynamicRef resolution
    // This is a complex feature that requires walking up the resolution context
    // to find the nearest $dynamicAnchor
    throw new Error('$dynamicRef resolution not yet implemented');
  }
}

/**
 * JSON Schema specification handler
 */
export class JsonSchemaHandler implements SpecificationHandler {
  private versionStrategies = new Map<string, JsonSchemaVersionStrategy>();

  constructor() {
    // Register version strategies
    this.versionStrategies.set('draft-04', new Draft04Strategy());
    this.versionStrategies.set('draft-05', new Draft04Strategy()); // Same as Draft 04
    this.versionStrategies.set('draft-06', new Draft06Strategy());
    this.versionStrategies.set('draft-07', new Draft07Strategy());
    this.versionStrategies.set('draft-2019-09', new Draft201909Strategy());
    this.versionStrategies.set('draft-2020-12', new Draft202012Strategy());
  }

  canHandle(info: SpecificationInfo): boolean {
    return info.type === 'json-schema';
  }

  getFeatures(version: string): SpecificationFeatures {
    const strategy = this.getVersionStrategy(version);
    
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
        return this.getFeatures('draft-07'); // Default fallback
    }
  }

  validateReference(ref: string, context: ResolutionContext): boolean {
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
  getVersionStrategy(version: string): JsonSchemaVersionStrategy {
    const strategy = this.versionStrategies.get(version);
    if (!strategy) {
      // Default to Draft 07 strategy
      return this.versionStrategies.get('draft-07')!;
    }
    return strategy;
  }

  /**
   * Resolve base URI for a schema using version-specific strategy
   */
  resolveBaseUri(schema: any, context: ResolutionContext): string {
    const strategy = this.getVersionStrategy(context.specification.version);
    return strategy.resolveBaseUri(schema, context);
  }

  /**
   * Check if adjacent keywords should be processed
   */
  shouldProcessAdjacentKeywords(version: string): boolean {
    const strategy = this.getVersionStrategy(version);
    return strategy.shouldProcessAdjacentKeywords();
  }

  /**
   * Get the definitions keyword for this version
   */
  getDefinitionsKeyword(version: string): 'definitions' | '$defs' {
    const strategy = this.getVersionStrategy(version);
    return strategy.getDefinitionsKeyword();
  }
}
