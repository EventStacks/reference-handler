import type { SpecificationInfo, SpecificationFeatures } from './types.js';

/**
 * Detect specification from schema object
 */
function detectSpecification(schema: any): SpecificationInfo {
    if (!schema || typeof schema !== 'object') {
      return getDefaultSpecification();
    }

    // Try OpenAPI detection first (has explicit identifiers)
    const openApiInfo = detectOpenApi(schema);
    if (openApiInfo) {
      return openApiInfo;
    }

    // Try AsyncAPI detection (has explicit identifiers)
    const asyncApiInfo = detectAsyncApi(schema);
    if (asyncApiInfo) {
      return asyncApiInfo;
    }

    // Try JSON Schema detection last (can have overlapping patterns)
    const jsonSchemaInfo = detectJsonSchema(schema);
    if (jsonSchemaInfo) {
      return jsonSchemaInfo;
    }

    // Default fallback
    return getDefaultSpecification();
  }

/**
 * Detect JSON Schema specification
 */
function detectJsonSchema(schema: any): SpecificationInfo | null {
    // Check for $schema field
    if (schema.$schema) {
      const schemaUri = schema.$schema.toLowerCase();
      
      if (schemaUri.includes('draft-04') || schemaUri.includes('draft/04')) {
        return {
          type: 'json-schema',
          version: 'draft-04',
          features: getJsonSchemaFeatures('draft-04')
        };
      }
      
      if (schemaUri.includes('draft-06') || schemaUri.includes('draft/06')) {
        return {
          type: 'json-schema',
          version: 'draft-06',
          features: getJsonSchemaFeatures('draft-06')
        };
      }
      
      if (schemaUri.includes('draft-07') || schemaUri.includes('draft/07')) {
        return {
          type: 'json-schema',
          version: 'draft-07',
          features: getJsonSchemaFeatures('draft-07')
        };
      }
      
      if (schemaUri.includes('2019-09')) {
        return {
          type: 'json-schema',
          version: 'draft-2019-09',
          features: getJsonSchemaFeatures('draft-2019-09')
        };
      }
      
      if (schemaUri.includes('2020-12')) {
        return {
          type: 'json-schema',
          version: 'draft-2020-12',
          features: getJsonSchemaFeatures('draft-2020-12')
        };
      }
    }

    // Check for JSON Schema patterns (without explicit $schema)
    if (hasJsonSchemaPatterns(schema)) {
      return {
        type: 'json-schema',
        version: 'draft-2019-09', // Default to draft-2019-09 for backward compatibility
        features: getJsonSchemaFeatures('draft-2019-09')
      };
    }

    return null;
  }

/**
 * Detect OpenAPI specification
 */
function detectOpenApi(schema: any): SpecificationInfo | null {
    // OpenAPI 2.0 (Swagger)
    if (schema.swagger) {
      return {
        type: 'openapi',
        version: schema.swagger,
        features: getOpenApiFeatures(schema.swagger)
      };
    }

    // OpenAPI 3.x
    if (schema.openapi) {
      return {
        type: 'openapi',
        version: schema.openapi,
        features: getOpenApiFeatures(schema.openapi)
      };
    }

    return null;
  }

/**
 * Detect AsyncAPI specification
 */
function detectAsyncApi(schema: any): SpecificationInfo | null {
    if (schema.asyncapi) {
      return {
        type: 'asyncapi',
        version: schema.asyncapi,
        features: getAsyncApiFeatures(schema.asyncapi)
      };
    }

    return null;
  }

/**
 * Check for JSON Schema patterns
 */
function hasJsonSchemaPatterns(schema: any): boolean {
    // Look for common JSON Schema keywords
    const jsonSchemaKeywords = [
      'type', 'properties', 'items', 'required', 'enum',
      'const', 'allOf', 'anyOf', 'oneOf', 'not',
      'definitions', '$defs', '$ref', '$id', 'id'
    ];

    return jsonSchemaKeywords.some(keyword => schema.hasOwnProperty(keyword));
  }

/**
 * Get features for JSON Schema versions
 */
function getJsonSchemaFeatures(version: string): SpecificationFeatures {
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
          supportsDynamicRefs: true, // $recursiveRef
          supportsMultiFormat: false,
          baseUriStrategy: 'id',
          referenceExtensions: [],
          definitionsKeyword: '$defs'
        };

      case 'draft-2020-12':
        return {
          supportsAdjacentKeywords: true,
          supportsDynamicRefs: true, // $dynamicRef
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
 * Get features for OpenAPI versions
 */
function getOpenApiFeatures(version: string): SpecificationFeatures {
    if (version === '2.0') {
      return {
        supportsAdjacentKeywords: false,
        supportsDynamicRefs: false,
        supportsMultiFormat: false,
        baseUriStrategy: 'document',
        referenceExtensions: [],
        definitionsKeyword: 'definitions'
      };
    }

    if (version.startsWith('3.0')) {
      return {
        supportsAdjacentKeywords: true,
        supportsDynamicRefs: false,
        supportsMultiFormat: false,
        baseUriStrategy: 'server',
        referenceExtensions: [],
        definitionsKeyword: 'components/schemas'
      };
    }

    if (version.startsWith('3.1')) {
      return {
        supportsAdjacentKeywords: true,
        supportsDynamicRefs: false,
        supportsMultiFormat: false,
        baseUriStrategy: 'id',
        referenceExtensions: ['summary', 'description'],
        definitionsKeyword: 'components/schemas'
      };
    }

    if (version.startsWith('3.2')) {
      return {
        supportsAdjacentKeywords: true,
        supportsDynamicRefs: false,
        supportsMultiFormat: false,
        baseUriStrategy: 'self',
        referenceExtensions: ['summary', 'description'],
        definitionsKeyword: 'components/schemas'
      };
    }

    // Default to 3.0 features
    return getOpenApiFeatures('3.0.0');
  }

/**
 * Get features for AsyncAPI versions
 */
function getAsyncApiFeatures(version: string): SpecificationFeatures {
    if (version.startsWith('2.')) {
      return {
        supportsAdjacentKeywords: false,
        supportsDynamicRefs: false,
        supportsMultiFormat: false,
        baseUriStrategy: 'document',
        referenceExtensions: [],
        definitionsKeyword: 'components/schemas'
      };
    }

    if (version.startsWith('3.')) {
      return {
        supportsAdjacentKeywords: false,
        supportsDynamicRefs: false,
        supportsMultiFormat: true,
        baseUriStrategy: 'document',
        referenceExtensions: [],
        definitionsKeyword: 'components/schemas'
      };
    }

    // Default to 2.x features
    return getAsyncApiFeatures('2.0.0');
  }

/**
 * Get default specification (JSON Schema Draft 07)
 */
function getDefaultSpecification(): SpecificationInfo {
    return {
      type: 'json-schema',
      version: 'draft-07',
      features: getJsonSchemaFeatures('draft-07')
    };
  }

/**
 * Detect specification from file content
 */
function detectSpecificationFromContent(content: any): SpecificationInfo {
  return detectSpecification(content);
}

/**
 * Detect specification from file path (basic heuristics)
 */
function detectSpecificationFromPath(path: string): SpecificationInfo | null {
    const filename = path.toLowerCase();
    
    if (filename.includes('openapi') || filename.includes('swagger')) {
      return {
        type: 'openapi',
        version: '3.0.0', // Default assumption
        features: getOpenApiFeatures('3.0.0')
      };
    }
    
    if (filename.includes('asyncapi')) {
      return {
        type: 'asyncapi',
        version: '2.0.0', // Default assumption
        features: getAsyncApiFeatures('2.0.0')
      };
    }
    
    // Cannot reliably detect JSON Schema from path alone
    return null;
}

/**
 * Specification detector object with all detection functions
 */
export const specificationDetector = {
  detect: detectSpecification,
  detectFromContent: detectSpecificationFromContent,
  detectFromPath: detectSpecificationFromPath,
};

// Export individual functions for direct use
export {
  detectSpecification,
  detectSpecificationFromContent,
  detectSpecificationFromPath,
  detectJsonSchema,
  detectOpenApi,
  detectAsyncApi,
  hasJsonSchemaPatterns,
  getJsonSchemaFeatures,
  getOpenApiFeatures,
  getAsyncApiFeatures,
  getDefaultSpecification,
};
