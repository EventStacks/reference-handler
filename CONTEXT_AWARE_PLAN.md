# Context-Aware Reference Handler Implementation Plan

## Overview

This document outlines the implementation plan for making the reference handler library context-aware, enabling it to properly handle different specification types (AsyncAPI, OpenAPI, JSON Schema) with their specific reference resolution rules.

## Architecture

### Core Components

1. **Specification Context System** (`lib/specification/`)
   - `context.ts` - Core context types and interfaces
   - `detection.ts` - Specification detection logic
   - `capabilities.ts` - Reference resolution capabilities per context
   - `index.ts` - Public API exports

2. **Context-Aware Resolver** (`lib/context-aware-resolver.ts`)
   - Main resolution logic that understands different contexts
   - Integrates with existing `$Refs` system
   - Handles context transitions and nested specifications

3. **Integration Points**
   - Modify existing parsers to detect and track contexts
   - Update reference resolution to use context-aware logic
   - Enhance error reporting with context information

## Implementation Status

### ✅ Completed

1. **Core Context Types** - Defined all specification context interfaces
2. **Specification Detection** - Logic to identify AsyncAPI, OpenAPI, JSON Schema
3. **Capabilities System** - Reference resolution rules per specification type
4. **Context Stack** - Track nested specification contexts
5. **Context-Aware Resolver** - Main resolution logic framework

### 🚧 In Progress

1. **Integration with Existing System** - Need to modify existing components
2. **Testing Framework** - Need to create comprehensive tests

### 📋 Pending

1. **Parser Integration** - Modify parsers to use context detection
2. **Reference Resolution Integration** - Update existing resolution logic
3. **Error Handling Enhancement** - Context-aware error messages
4. **Performance Optimization** - Caching and optimization
5. **Documentation** - API documentation and examples

## Key Features

### Specification Support

#### JSON Schema
- **Versions**: Draft 04, 05, 06, 07, 2019-09, 2020-12
- **Key Features**:
  - Version-specific `id` vs `$id` keyword handling
  - `definitions` vs `$defs` keyword support
  - Adjacent keywords processing (2019-09+)
  - Dynamic references (2020-12)
  - Boolean schema support (06+)

#### OpenAPI
- **Versions**: 2.0 (Swagger), 3.0, 3.1, 3.2
- **Key Features**:
  - Version-specific component structure (separate vs unified)
  - Base URI resolution strategies (document → server → $id → $self)
  - Reference Object extensions (3.1+)
  - JSON Schema integration with version mapping

#### AsyncAPI
- **Versions**: 2.0-2.6, 3.0
- **Key Features**:
  - Multi-format schema support (3.0)
  - Runtime expressions (3.0)
  - Operation-centric vs channel-centric models
  - Enhanced trait system (3.0)

### Context Awareness

1. **Nested Contexts** - Handle JSON Schema within AsyncAPI/OpenAPI
2. **Context Transitions** - Detect when moving between specification types
3. **Version-Specific Rules** - Apply correct reference resolution per version
4. **Base URI Handling** - Context-specific base URI resolution strategies

## Integration Strategy

### Phase 1: Core Integration
1. Modify `parse.ts` to detect root specification context
2. Update `resolve-external.ts` to use context-aware resolution
3. Integrate context stack with `$Refs` traversal

### Phase 2: Advanced Features
1. Implement nested context detection during traversal
2. Add anchor and dynamic reference support
3. Enhance error messages with context information

### Phase 3: Optimization
1. Add context caching for performance
2. Optimize context detection algorithms
3. Add comprehensive test coverage

## Testing Strategy

### Test Categories

1. **Specification Detection Tests**
   - Correct identification of AsyncAPI, OpenAPI, JSON Schema
   - Version detection accuracy
   - Nested specification detection

2. **Context-Aware Resolution Tests**
   - Version-specific reference resolution rules
   - Base URI resolution strategies
   - Cross-specification reference handling

3. **Integration Tests**
   - Real-world specification files
   - Complex nested scenarios
   - Performance benchmarks

### Test Structure

Each specification branch will have its own comprehensive test suite:
- `asyncapi_context` branch - AsyncAPI-specific tests
- `openapi_context` branch - OpenAPI-specific tests  
- `jsonschema_context` branch - JSON Schema-specific tests

## Branch Strategy

### Main Branches

1. **`become_context_aware`** (this branch)
   - Core context system implementation
   - Base types and detection logic
   - Integration framework

2. **`asyncapi_context`**
   - AsyncAPI-specific implementation
   - AsyncAPI test suite
   - AsyncAPI research documentation

3. **`openapi_context`**
   - OpenAPI-specific implementation
   - OpenAPI test suite
   - OpenAPI research documentation

4. **`jsonschema_context`**
   - JSON Schema-specific implementation
   - JSON Schema test suite
   - JSON Schema research documentation

### Development Flow

1. Implement core functionality in `become_context_aware`
2. Create specification-specific implementations in respective branches
3. Merge specification branches back to `become_context_aware`
4. Final integration and testing
5. Merge to `main` when complete

## API Design

### Context-Aware Parser Options

```typescript
interface ContextAwareOptions extends ParserOptions {
  /** Enable context-aware resolution */
  contextAware?: boolean;
  
  /** Specification type hint (for ambiguous cases) */
  specificationHint?: SpecificationType;
  
  /** Version hint (for ambiguous cases) */
  versionHint?: string;
  
  /** Enable nested context detection */
  detectNestedContexts?: boolean;
  
  /** Context-specific validation rules */
  contextValidation?: boolean;
}
```

### Enhanced Error Information

```typescript
interface ContextAwareError extends Error {
  /** Context where error occurred */
  context: SpecificationContext;
  
  /** Reference that caused the error */
  reference: string;
  
  /** Suggested fixes based on context */
  suggestions?: string[];
}
```

## Performance Considerations

1. **Context Caching** - Cache detected contexts by document path
2. **Lazy Detection** - Only detect contexts when needed
3. **Efficient Traversal** - Minimize redundant context checks
4. **Memory Management** - Clean up context stacks appropriately

## Migration Path

### Backward Compatibility
- All existing functionality remains unchanged by default
- Context-aware features are opt-in via options
- Existing tests continue to pass

### Gradual Adoption
1. Users can enable context awareness per parser instance
2. Specific specification contexts can be enabled independently
3. Fallback to legacy behavior for unknown specifications

## Future Enhancements

1. **Plugin System** - Allow custom specification handlers
2. **Schema Validation** - Context-aware schema validation
3. **IDE Integration** - Context-aware autocomplete and validation
4. **Performance Monitoring** - Track context detection performance
5. **Advanced Caching** - Cross-document context caching

## Success Criteria

1. **Functionality** - All specification types correctly handled
2. **Performance** - No significant performance regression
3. **Compatibility** - Full backward compatibility maintained
4. **Test Coverage** - >95% test coverage for context-aware features
5. **Documentation** - Comprehensive API and usage documentation

## Next Steps

1. Fix any linting errors in current implementation
2. Create basic integration with existing parser
3. Implement specification-specific branches
4. Create comprehensive test suites
5. Performance testing and optimization
