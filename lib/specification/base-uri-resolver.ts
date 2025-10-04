import type { SpecificationInfo } from './types.js';
import * as url from '../util/url.js';

/**
 * Gets the base URI for a document based on specification rules
 * 
 * @param document - The document to get base URI for
 * @param documentPath - The path to the document
 * @param specificationInfo - The specification information
 * @returns The base URI to use for resolving references
 */
function getBaseUri(
  document: any,
  documentPath: string,
  specificationInfo: SpecificationInfo
): string {
  const strategy = specificationInfo.features.baseUriStrategy;

  switch (strategy) {
    case 'id':
      // JSON Schema Draft 04/06/07: Use 'id' field if present
      if (document && typeof document === 'object' && document.id) {
        return document.id;
      }
      return documentPath;

    case 'self':
      // OpenAPI 3.2: Use '$self' field if present
      if (document && typeof document === 'object' && document.$self) {
        return document.$self;
      }
      return documentPath;

    case 'document':
      // Always use document path
      return documentPath;

    case 'server':
      // OpenAPI/AsyncAPI: Use server URL if available
      // For now, fallback to document path
      // TODO: Implement server-based resolution for OpenAPI/AsyncAPI
      return documentPath;

    default:
      return documentPath;
  }
}

/**
 * Resolves a reference URI against a base URI using specification-specific rules
 * 
 * @param refUri - The reference URI to resolve
 * @param currentDocument - The current document containing the reference
 * @param documentPath - The path to the current document
 * @param specificationInfo - The specification information
 * @returns The resolved absolute URI
 */
export function resolveBaseUri(
  refUri: string,
  currentDocument: any,
  documentPath: string,
  specificationInfo?: SpecificationInfo
): string {
  if (!specificationInfo) {
    // Fallback to document-based resolution
    return url.resolve(documentPath, refUri);
  }

  const baseUri = getBaseUri(currentDocument, documentPath, specificationInfo);
  return url.resolve(baseUri, refUri);
}

/**
 * Extracts the base URI from a document based on specification rules
 * This is useful for understanding what base URI would be used without resolving a reference
 * 
 * @param document - The document to extract base URI from
 * @param documentPath - The path to the document
 * @param specificationInfo - The specification information
 * @returns The base URI that would be used
 */
export function getDocumentBaseUri(
  document: any,
  documentPath: string,
  specificationInfo?: SpecificationInfo
): string {
  if (!specificationInfo) {
    return documentPath;
  }

  return getBaseUri(document, documentPath, specificationInfo);
}

/**
 * Base URI resolver that handles specification-specific base URI resolution strategies
 */
export class BaseUriResolver {
  /**
   * Resolves a reference URI against a base URI using specification-specific rules
   */
  resolve(
    refUri: string,
    currentDocument: any,
    documentPath: string,
    specificationInfo?: SpecificationInfo
  ): string {
    return resolveBaseUri(refUri, currentDocument, documentPath, specificationInfo);
  }

  /**
   * Extracts the base URI from a document based on specification rules
   */
  getDocumentBaseUri(
    document: any,
    documentPath: string,
    specificationInfo?: SpecificationInfo
  ): string {
    return getDocumentBaseUri(document, documentPath, specificationInfo);
  }
}

/**
 * Default base URI resolver instance
 */
export const defaultBaseUriResolver = new BaseUriResolver();
