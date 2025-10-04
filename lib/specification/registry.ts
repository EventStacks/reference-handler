import type { SpecificationInfo, SpecificationHandler } from './types.js';

/**
 * Registry state for specification handlers
 */
interface RegistryState {
  handlers: Map<string, SpecificationHandler>;
}

/**
 * Create a new registry state
 */
function createRegistryState(): RegistryState {
  return {
    handlers: new Map<string, SpecificationHandler>(),
  };
}

/**
 * Register a specification handler
 */
function registerHandler(state: RegistryState, pattern: string, handler: SpecificationHandler): void {
  state.handlers.set(pattern, handler);
}

/**
 * Get handler for a specification
 */
function getHandler(state: RegistryState, info: SpecificationInfo): SpecificationHandler {
  // Try exact match first
  const exactKey = `${info.type}:${info.version}`;
  if (state.handlers.has(exactKey)) {
    return state.handlers.get(exactKey)!;
  }

  // Try type-only match
  const typeKey = info.type;
  if (state.handlers.has(typeKey)) {
    return state.handlers.get(typeKey)!;
  }

  // Try version pattern matches
  for (const [pattern, handler] of state.handlers.entries()) {
    if (matchesPattern(pattern, info)) {
      return handler;
    }
  }

  throw new Error(`No handler found for specification: ${info.type} ${info.version}`);
}

/**
 * Get all supported specifications
 */
function getSupportedSpecifications(state: RegistryState): string[] {
  return Array.from(state.handlers.keys());
}

/**
 * Check if a handler exists for the specification
 */
function hasHandler(state: RegistryState, info: SpecificationInfo): boolean {
  try {
    getHandler(state, info);
    return true;
  } catch {
    return false;
  }
}

/**
 * Check if pattern matches specification info
 */
function matchesPattern(pattern: string, info: SpecificationInfo): boolean {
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

/**
 * Create a specification registry with functional interface
 */
export function createSpecificationRegistry(): {
  register: (pattern: string, handler: SpecificationHandler) => void;
  getHandler: (info: SpecificationInfo) => SpecificationHandler;
  getSupportedSpecifications: () => string[];
  hasHandler: (info: SpecificationInfo) => boolean;
} {
  const state = createRegistryState();
  
  return {
    register: (pattern: string, handler: SpecificationHandler) => registerHandler(state, pattern, handler),
    getHandler: (info: SpecificationInfo) => getHandler(state, info),
    getSupportedSpecifications: () => getSupportedSpecifications(state),
    hasHandler: (info: SpecificationInfo) => hasHandler(state, info),
  };
}

/**
 * Legacy class-like interface for backward compatibility
 */
export class SpecificationRegistry {
  private registry = createSpecificationRegistry();

  register(pattern: string, handler: SpecificationHandler): void {
    this.registry.register(pattern, handler);
  }

  getHandler(info: SpecificationInfo): SpecificationHandler {
    return this.registry.getHandler(info);
  }

  getSupportedSpecifications(): string[] {
    return this.registry.getSupportedSpecifications();
  }

  hasHandler(info: SpecificationInfo): boolean {
    return this.registry.hasHandler(info);
  }
}
