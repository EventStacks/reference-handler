/**
 * Reference resolution capabilities for different specification contexts
 * 
 * This module defines the reference resolution capabilities and rules
 * for different specification types and versions.
 */

import {
  SpecificationContext,
  SpecificationType,
  JsonSchemaContext,
  OpenApiContext,
  AsyncApiContext,
  JsonSchemaDraft,
  OpenApiVersion,
  AsyncApiVersion,
  ReferenceCapabilities
} from './context.js';

/**
 * Get reference resolution capabilities for a given context
 */
export function getReferenceCapabilities(context: SpecificationContext): ReferenceCapabilities {
  switch (context.type) {
    case SpecificationType.JSON_SCHEMA:
      return getJsonSchemaCapabilities(context as JsonSchemaContext);
    
    case SpecificationType.OPENAPI:
      return getOpenApiCapabilities(context as OpenApiContext);
    
    case SpecificationType.ASYNCAPI:
      return getAsyncApiCapabilities(context as AsyncApiContext);
    
    default:
      return getDefaultCapabilities();
  }
}

/**
 * Get JSON Schema reference capabilities
 */
function getJsonSchemaCapabilities(context: JsonSchemaContext): ReferenceCapabilities {
  const isDraft2019Plus = [
    JsonSchemaDraft.DRAFT_2019_09,
    JsonSchemaDraft.DRAFT_2020_12
  ].includes(context.version);
  
  const isDraft2020Plus = context.version === JsonSchemaDraft.DRAFT_2020_12;
  
  return {
    supportsExternalRefs: true,
    supportsFragments: true,
    supportsAnchors: isDraft2019Plus,
    supportsDynamicRefs: isDraft2020Plus,
    baseUriStrategy: 'id-based',
    validationRules: {
      requireUri: false, // JSON Schema allows relative references
      allowFragmentsInId: context.version === JsonSchemaDraft.DRAFT_04 || context.version === JsonSchemaDraft.DRAFT_05,
      processAdjacentKeywords: context.supportsAdjacentKeywords
    }
  };
}

/**
 * Get OpenAPI reference capabilities
 */
function getOpenApiCapabilities(context: OpenApiContext): ReferenceCapabilities {
  let baseUriStrategy: ReferenceCapabilities['baseUriStrategy'] = 'document';
  
  switch (context.version) {
    case OpenApiVersion.V2_0:
      baseUriStrategy = 'document';
      break;
    case OpenApiVersion.V3_0:
      baseUriStrategy = 'server';
      break;
    case OpenApiVersion.V3_1:
      baseUriStrategy = 'id-based'; // JSON Schema $id support
      break;
    case OpenApiVersion.V3_2:
      baseUriStrategy = 'self-field'; // $self field support
      break;
  }
  
  return {
    supportsExternalRefs: true,
    supportsFragments: true,
    supportsAnchors: context.version === OpenApiVersion.V3_1 || context.version === OpenApiVersion.V3_2,
    supportsDynamicRefs: context.version === OpenApiVersion.V3_1 || context.version === OpenApiVersion.V3_2,
    baseUriStrategy,
    validationRules: {
      requireUri: true, // OpenAPI requires URI format for references
      allowFragmentsInId: false, // OpenAPI doesn't allow fragments in $id
      processAdjacentKeywords: context.supportsRefExtensions
    }
  };
}

/**
 * Get AsyncAPI reference capabilities
 */
function getAsyncApiCapabilities(context: AsyncApiContext): ReferenceCapabilities {
  const isV3 = context.version === AsyncApiVersion.V3_0;
  
  return {
    supportsExternalRefs: true,
    supportsFragments: true,
    supportsAnchors: false, // AsyncAPI doesn't have anchor support like JSON Schema
    supportsDynamicRefs: false, // AsyncAPI doesn't have dynamic references
    baseUriStrategy: 'document', // AsyncAPI uses document-based resolution
    validationRules: {
      requireUri: true, // AsyncAPI 3.0 requires URI format
      allowFragmentsInId: false,
      processAdjacentKeywords: false // AsyncAPI doesn't support adjacent keywords in references
    }
  };
}

/**
 * Get default capabilities for unknown specifications
 */
function getDefaultCapabilities(): ReferenceCapabilities {
  return {
    supportsExternalRefs: true,
    supportsFragments: true,
    supportsAnchors: false,
    supportsDynamicRefs: false,
    baseUriStrategy: 'document',
    validationRules: {
      requireUri: false,
      allowFragmentsInId: false,
      processAdjacentKeywords: false
    }
  };
}

/**
 * Check if a reference is valid in the given context
 */
export function isValidReference(ref: string, context: SpecificationContext): boolean {
  const capabilities = getReferenceCapabilities(context);
  
  // Check URI requirement
  if (capabilities.validationRules.requireUri) {
    try {
      new URL(ref, 'http://example.com'); // Test if it's a valid URI reference
    } catch {
      // If it's not a valid URI, check if it's a valid relative reference
      if (!ref.startsWith('#') && !ref.includes('/')) {
        return false;
      }
    }
  }
  
  // Check fragment support
  if (ref.includes('#') && !capabilities.supportsFragments) {
    return false;
  }
  
  // Additional validation based on specification type
  switch (context.type) {
    case SpecificationType.JSON_SCHEMA:
      return isValidJsonSchemaReference(ref, context as JsonSchemaContext);
    
    case SpecificationType.OPENAPI:
      return isValidOpenApiReference(ref, context as OpenApiContext);
    
    case SpecificationType.ASYNCAPI:
      return isValidAsyncApiReference(ref, context as AsyncApiContext);
    
    default:
      return true; // Allow all references for unknown types
  }
}

/**
 * Validate JSON Schema reference
 */
function isValidJsonSchemaReference(ref: string, context: JsonSchemaContext): boolean {
  // Check for dynamic references in unsupported versions
  if (ref.includes('$dynamicRef') && !context.supportsDynamicRefs) {
    return false;
  }
  
  // Check for recursive references in unsupported versions
  if (ref.includes('$recursiveRef') && context.version !== JsonSchemaDraft.DRAFT_2019_09) {
    return false;
  }
  
  return true;
}

/**
 * Validate OpenAPI reference
 */
function isValidOpenApiReference(ref: string, context: OpenApiContext): boolean {
  // OpenAPI 2.0 uses different component paths
  if (context.version === OpenApiVersion.V2_0) {
    const validPrefixes = [
      '#/definitions/',
      '#/parameters/',
      '#/responses/',
      '#/securityDefinitions/'
    ];
    
    if (ref.startsWith('#/') && !validPrefixes.some(prefix => ref.startsWith(prefix))) {
      return false;
    }
  } else {
    // OpenAPI 3.0+ uses unified components structure
    if (ref.startsWith('#/') && !ref.startsWith('#/components/')) {
      // Allow root-level references and external references
      return !ref.startsWith('#/definitions/');
    }
  }
  
  return true;
}

/**
 * Validate AsyncAPI reference
 */
function isValidAsyncApiReference(ref: string, context: AsyncApiContext): boolean {
  // AsyncAPI 3.0 has expanded component types
  if (context.version === AsyncApiVersion.V3_0) {
    const validComponentTypes = [
      'schemas', 'messages', 'securitySchemes', 'parameters',
      'correlationIds', 'operationTraits', 'messageTraits',
      'serverBindings', 'channelBindings', 'operationBindings',
      'messageBindings', 'servers', 'channels', 'operations',
      'replies', 'replyAddresses', 'externalDocs', 'tags'
    ];
    
    if (ref.startsWith('#/components/')) {
      const componentType = ref.split('/')[2];
      return validComponentTypes.includes(componentType);
    }
  }
  
  return true;
}

/**
 * Get the appropriate reference resolution strategy for a context
 */
export function getResolutionStrategy(context: SpecificationContext): {
  resolveExternal: boolean;
  resolveInternal: boolean;
  followCircular: boolean;
  maxDepth: number;
} {
  const capabilities = getReferenceCapabilities(context);
  
  return {
    resolveExternal: capabilities.supportsExternalRefs,
    resolveInternal: true,
    followCircular: true,
    maxDepth: capabilities.supportsDynamicRefs ? 100 : 50 // Higher depth for dynamic refs
  };
}

/**
 * Get component path patterns for different specification types
 */
export function getComponentPathPatterns(context: SpecificationContext): string[] {
  switch (context.type) {
    case SpecificationType.JSON_SCHEMA:
      const jsonContext = context as JsonSchemaContext;
      return [
        `#/${jsonContext.defsKeyword}/`,
        '#/properties/',
        '#/items/',
        '#/allOf/',
        '#/oneOf/',
        '#/anyOf/',
        '#/not/'
      ];
    
    case SpecificationType.OPENAPI:
      const openApiContext = context as OpenApiContext;
      if (openApiContext.version === OpenApiVersion.V2_0) {
        return [
          '#/definitions/',
          '#/parameters/',
          '#/responses/',
          '#/securityDefinitions/'
        ];
      } else {
        return [
          '#/components/schemas/',
          '#/components/parameters/',
          '#/components/responses/',
          '#/components/securitySchemes/',
          '#/components/examples/',
          '#/components/requestBodies/',
          '#/components/headers/',
          '#/components/links/',
          '#/components/callbacks/',
          ...(openApiContext.version !== OpenApiVersion.V3_0 ? ['#/components/pathItems/'] : [])
        ];
      }
    
    case SpecificationType.ASYNCAPI:
      const asyncApiContext = context as AsyncApiContext;
      const baseComponents = [
        '#/components/schemas/',
        '#/components/messages/',
        '#/components/securitySchemes/',
        '#/components/parameters/',
        '#/components/correlationIds/',
        '#/components/operationTraits/',
        '#/components/messageTraits/',
        '#/components/serverBindings/',
        '#/components/channelBindings/',
        '#/components/operationBindings/',
        '#/components/messageBindings/'
      ];
      
      if (asyncApiContext.version === AsyncApiVersion.V3_0) {
        return [
          ...baseComponents,
          '#/components/servers/',
          '#/components/channels/',
          '#/components/operations/',
          '#/components/replies/',
          '#/components/replyAddresses/',
          '#/components/externalDocs/',
          '#/components/tags/'
        ];
      }
      
      return baseComponents;
    
    default:
      return ['#/'];
  }
}
