/**
 * Context-aware specification handling for reference resolution
 * 
 * This module provides the core context system that allows the reference handler
 * to understand and properly handle different specification types (AsyncAPI, OpenAPI, JSON Schema)
 * and their various versions, each with different reference resolution rules.
 */

/**
 * Supported specification types
 */
export enum SpecificationType {
  JSON_SCHEMA = 'json-schema',
  OPENAPI = 'openapi', 
  ASYNCAPI = 'asyncapi',
  UNKNOWN = 'unknown'
}

/**
 * JSON Schema draft versions with their specific reference handling rules
 */
export enum JsonSchemaDraft {
  DRAFT_04 = 'draft-04',
  DRAFT_05 = 'draft-05', 
  DRAFT_06 = 'draft-06',
  DRAFT_07 = 'draft-07',
  DRAFT_2019_09 = 'draft/2019-09',
  DRAFT_2020_12 = 'draft/2020-12'
}

/**
 * OpenAPI specification versions
 */
export enum OpenApiVersion {
  V2_0 = '2.0',
  V3_0 = '3.0',
  V3_1 = '3.1', 
  V3_2 = '3.2'
}

/**
 * AsyncAPI specification versions
 */
export enum AsyncApiVersion {
  V2_0 = '2.0',
  V2_1 = '2.1',
  V2_2 = '2.2',
  V2_3 = '2.3',
  V2_4 = '2.4',
  V2_5 = '2.5',
  V2_6 = '2.6',
  V3_0 = '3.0'
}

/**
 * Context information for a specific location in a document
 */
export interface SpecificationContext {
  /** The type of specification */
  type: SpecificationType;
  
  /** Version-specific information */
  version: string;
  
  /** Path within the document where this context applies */
  path: string[];
  
  /** Parent context (for nested specifications) */
  parent?: SpecificationContext;
  
  /** Base URI for this context */
  baseUri?: string;
  
  /** Additional context-specific metadata */
  metadata?: Record<string, any>;
}

/**
 * JSON Schema specific context
 */
export interface JsonSchemaContext extends SpecificationContext {
  type: SpecificationType.JSON_SCHEMA;
  version: JsonSchemaDraft;
  
  /** Whether this schema supports boolean schemas (draft 06+) */
  supportsBooleanSchemas: boolean;
  
  /** Whether adjacent keywords are processed alongside $ref (2019-09+) */
  supportsAdjacentKeywords: boolean;
  
  /** Whether dynamic references are supported (2020-12+) */
  supportsDynamicRefs: boolean;
  
  /** ID keyword used ('id' for draft 04-05, '$id' for draft 06+) */
  idKeyword: 'id' | '$id';
  
  /** Definitions keyword used ('definitions' for draft 04-07, '$defs' for 2019-09+) */
  defsKeyword: 'definitions' | '$defs';
}

/**
 * OpenAPI specific context
 */
export interface OpenApiContext extends SpecificationContext {
  type: SpecificationType.OPENAPI;
  version: OpenApiVersion;
  
  /** JSON Schema version used by this OpenAPI version */
  jsonSchemaVersion: JsonSchemaDraft;
  
  /** Whether Reference Objects can have extensions (3.1+) */
  supportsRefExtensions: boolean;
  
  /** Whether $self field is supported for base URI control (3.2+) */
  supportsSelfField: boolean;
  
  /** Components structure type */
  componentsStructure: 'separate' | 'unified'; // separate for 2.0, unified for 3.0+
}

/**
 * AsyncAPI specific context  
 */
export interface AsyncApiContext extends SpecificationContext {
  type: SpecificationType.ASYNCAPI;
  version: AsyncApiVersion;
  
  /** Whether multi-format schemas are supported (3.0+) */
  supportsMultiFormatSchemas: boolean;
  
  /** Whether runtime expressions are supported (3.0+) */
  supportsRuntimeExpressions: boolean;
  
  /** Whether operation-centric model is used (3.0+) vs channel-centric (2.x) */
  isOperationCentric: boolean;
  
  /** Enhanced trait system support (3.0+) */
  supportsEnhancedTraits: boolean;
}

/**
 * Context stack for tracking nested specification contexts
 */
export class ContextStack {
  private stack: SpecificationContext[] = [];
  
  /**
   * Push a new context onto the stack
   */
  push(context: SpecificationContext): void {
    // Set parent reference
    if (this.stack.length > 0) {
      const currentContext = this.current();
      if (currentContext) {
        context.parent = currentContext;
      }
    }
    this.stack.push(context);
  }
  
  /**
   * Pop the current context from the stack
   */
  pop(): SpecificationContext | undefined {
    return this.stack.pop();
  }
  
  /**
   * Get the current (top) context
   */
  current(): SpecificationContext | undefined {
    return this.stack[this.stack.length - 1];
  }
  
  /**
   * Get the root context
   */
  root(): SpecificationContext | undefined {
    return this.stack[0];
  }
  
  /**
   * Get the full context stack
   */
  getStack(): readonly SpecificationContext[] {
    return [...this.stack];
  }
  
  /**
   * Find the nearest context of a specific type
   */
  findContext(type: SpecificationType): SpecificationContext | undefined {
    for (let i = this.stack.length - 1; i >= 0; i--) {
      if (this.stack[i].type === type) {
        return this.stack[i];
      }
    }
    return undefined;
  }
  
  /**
   * Clear the entire stack
   */
  clear(): void {
    this.stack = [];
  }
}

/**
 * Reference resolution capabilities for different contexts
 */
export interface ReferenceCapabilities {
  /** Supports external references */
  supportsExternalRefs: boolean;
  
  /** Supports fragment identifiers */
  supportsFragments: boolean;
  
  /** Supports anchor-based references */
  supportsAnchors: boolean;
  
  /** Supports dynamic/recursive references */
  supportsDynamicRefs: boolean;
  
  /** Base URI resolution strategy */
  baseUriStrategy: 'document' | 'server' | 'id-based' | 'self-field';
  
  /** Reference validation rules */
  validationRules: {
    /** Whether references must be URIs */
    requireUri: boolean;
    
    /** Whether fragments are allowed in $id */
    allowFragmentsInId: boolean;
    
    /** Whether adjacent keywords are processed */
    processAdjacentKeywords: boolean;
  };
}
