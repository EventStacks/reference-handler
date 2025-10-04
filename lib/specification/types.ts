/**
 * Core types for specification detection and handling
 */

export interface SpecificationInfo {
  type: 'json-schema' | 'openapi' | 'asyncapi';
  version: string;
  features: SpecificationFeatures;
}

export interface SpecificationFeatures {
  supportsAdjacentKeywords: boolean;
  supportsDynamicRefs: boolean;
  supportsMultiFormat: boolean;
  baseUriStrategy: 'document' | 'server' | 'id' | 'self';
  referenceExtensions: string[];
  definitionsKeyword: 'definitions' | '$defs' | 'components/schemas';
}

export interface ResolutionContext {
  specification: SpecificationInfo;
  currentDocument: any;
  baseUri: string;
  documentPath: string;
  parentContext?: ResolutionContext;
  options: any; // Will be typed as ParserOptions later
}

export interface ReferenceResolutionResult {
  value: any;
  resolvedUri: string;
  context: ResolutionContext;
  metadata?: {
    isCircular?: boolean;
    isDynamic?: boolean;
    resolvedBy?: string;
  };
}

export interface SpecificationHandler {
  canHandle(info: SpecificationInfo): boolean;
  createResolver?(info: SpecificationInfo): any; // Will be typed later
  createBaseUriResolver?(info: SpecificationInfo): any; // Will be typed later
  validateReference?(ref: string, context: ResolutionContext): boolean;
  getFeatures(version: string): SpecificationFeatures;
}
