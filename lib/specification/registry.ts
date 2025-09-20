import type { SpecificationInfo, SpecificationHandler } from './types.js';

/**
 * Registry for specification handlers
 */
export class SpecificationRegistry {
  private handlers = new Map<string, SpecificationHandler>();

  /**
   * Register a specification handler
   */
  register(pattern: string, handler: SpecificationHandler): void {
    this.handlers.set(pattern, handler);
  }

  /**
   * Get handler for a specification
   */
  getHandler(info: SpecificationInfo): SpecificationHandler {
    // Try exact match first
    const exactKey = `${info.type}:${info.version}`;
    if (this.handlers.has(exactKey)) {
      return this.handlers.get(exactKey)!;
    }

    // Try type-only match
    const typeKey = info.type;
    if (this.handlers.has(typeKey)) {
      return this.handlers.get(typeKey)!;
    }

    // Try version pattern matches
    for (const [pattern, handler] of this.handlers.entries()) {
      if (this.matchesPattern(pattern, info)) {
        return handler;
      }
    }

    throw new Error(`No handler found for specification: ${info.type} ${info.version}`);
  }

  /**
   * Get all supported specifications
   */
  getSupportedSpecifications(): string[] {
    return Array.from(this.handlers.keys());
  }

  /**
   * Check if a handler exists for the specification
   */
  hasHandler(info: SpecificationInfo): boolean {
    try {
      this.getHandler(info);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Check if pattern matches specification info
   */
  private matchesPattern(pattern: string, info: SpecificationInfo): boolean {
    // Handle simple patterns like "json-schema", "openapi", etc.
    if (pattern === info.type) {
      return true;
    }

    // Handle version patterns like "json-schema:draft-*"
    if (pattern.includes(':')) {
      const [type, versionPattern] = pattern.split(':');
      if (type !== info.type) {
        return false;
      }

      // Simple wildcard matching
      if (versionPattern.endsWith('*')) {
        const prefix = versionPattern.slice(0, -1);
        return info.version.startsWith(prefix);
      }

      return versionPattern === info.version;
    }

    return false;
  }
}
