import { describe, it, expect } from "vitest";
import $RefParser from "../../../lib/index.js";
import path from "../../utils/path.js";

describe("Complex circular reference handling", () => {
  it("should handle multiple levels of circular references", async () => {
    const circularRefs = new Set<string>();
    const dereferenceCallbacks = new Set<string>();
    const parser = new $RefParser();
    
    const schema = await parser.dereference(path.rel("test/specs/circular/complex-circular.yaml"), {
      dereference: {
        circular: true,
        onCircular: (ref: string) => {
          circularRefs.add(ref);
          console.log(`Circular reference detected: ${ref}`);
        },
        onDereference: (refPath: string, value: any) => {
          dereferenceCallbacks.add(refPath);
          console.log(`Successfully dereferenced: ${refPath}`);
        }
      }
    });
    
    // Verify the schema was dereferenced successfully
    expect(schema).to.be.an('object');
    expect(parser.$refs.circular).to.equal(true);
    
    // Should have detected multiple circular references
    expect(circularRefs.size).to.be.greaterThan(0);
    console.log(`Total circular references detected: ${circularRefs.size}`);
    console.log(`Total successful dereferences: ${dereferenceCallbacks.size}`);
    
    // Verify the schema structure is maintained
    expect(schema).to.have.property('definitions');
    expect(schema.definitions).to.have.property('level1');
    expect(schema.definitions).to.have.property('level2');
    expect(schema.definitions).to.have.property('level3');
    
    // Verify circular references are properly handled
    // @ts-expect-error TS(2532): Object is possibly 'undefined'.
    expect(schema.definitions.level1.properties.self).to.equal(schema.definitions.level1);
  });

  it("should handle deeply nested circular references", async () => {
    const circularRefs = new Set<string>();
    const parser = new $RefParser();
    
    const schema = await parser.dereference(path.rel("test/specs/circular/complex-circular.yaml"), {
      dereference: {
        circular: true,
        onCircular: (ref: string) => {
          circularRefs.add(ref);
        }
      }
    });
    
    expect(schema).to.be.an('object');
    expect(parser.$refs.circular).to.equal(true);
    expect(circularRefs.size).to.be.greaterThan(0);
    
    // Verify deeply nested structure is maintained
    expect(schema.definitions).to.have.property('deepNested');
    // @ts-expect-error TS(2532): Object is possibly 'undefined'.
    expect(schema.definitions.deepNested.properties.child.properties.grandchild.properties.circular)
      .to.equal(schema.definitions.deepNested);
  });

  it("should handle multiple self-references without infinite loops", async () => {
    const parser = new $RefParser();
    
    // This should complete without stack overflow
    const schema = await parser.dereference(path.rel("test/specs/circular/complex-circular.yaml"), {
      dereference: {
        circular: true
      }
    });
    
    expect(schema).to.be.an('object');
    expect(parser.$refs.circular).to.equal(true);
    
    // Verify multiple self-references are handled
    expect(schema.definitions).to.have.property('multiSelf');
    // @ts-expect-error TS(2532): Object is possibly 'undefined'.
    expect(schema.definitions.multiSelf.properties.self1).to.equal(schema.definitions.multiSelf);
    // @ts-expect-error TS(2532): Object is possibly 'undefined'.
    expect(schema.definitions.multiSelf.properties.self2).to.equal(schema.definitions.multiSelf);
  });

  it("should detect circular references with 'ignore' option", async () => {
    const circularRefs = new Set<string>();
    const parser = new $RefParser();
    
    const schema = await parser.dereference(path.rel("test/specs/circular/complex-circular.yaml"), {
      dereference: {
        circular: "ignore",
        onCircular: (ref: string) => {
          circularRefs.add(ref);
          console.log(`Circular reference ignored: ${ref}`);
        }
      }
    });
    
    expect(schema).to.be.an('object');
    expect(parser.$refs.circular).to.equal(true);
    expect(circularRefs.size).to.be.greaterThan(0);
    
    // With 'ignore', circular references should remain as $ref pointers
    // @ts-expect-error TS(2532): Object is possibly 'undefined'.
    expect(schema.definitions.level1.properties.self).to.have.property('$ref');
  });

  it("should throw error when circular references are disabled", async () => {
    const parser = new $RefParser();
    
    try {
      await parser.dereference(path.rel("test/specs/circular/complex-circular.yaml"), {
        dereference: {
          circular: false
        }
      });
      
      // Should not reach here
      expect.fail("Expected ReferenceError to be thrown");
    } catch (error: any) {
      expect(error).to.be.an.instanceOf(ReferenceError);
      expect(error.message).to.contain("Circular $ref pointer found");
      expect(parser.$refs.circular).to.equal(true);
    }
  });
});
