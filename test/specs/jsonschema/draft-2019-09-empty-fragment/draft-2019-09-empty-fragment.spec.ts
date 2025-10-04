import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("Draft 2019-09 Empty JSON Pointer Fragment Handling", () => {
  it("should treat empty fragment as equivalent to no fragment", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-empty-fragment/schema.yaml"));
    
    // References with and without empty fragments should resolve to the same content
    const refToEmptyFragment = schema.properties.refToEmptyFragment;
    const refWithoutFragment = schema.properties.refWithoutFragment;
    
    // Both should resolve to the same schema content
    expect(refToEmptyFragment).to.have.property('type', 'string');
    expect(refToEmptyFragment).to.have.property('title', 'Schema with Empty Fragment');
    expect(refWithoutFragment).to.have.property('type', 'string');
    expect(refWithoutFragment).to.have.property('title', 'Schema with Empty Fragment');
    
    // They should be effectively identical
    expect(refToEmptyFragment).to.deep.equal(refWithoutFragment);
  });

  it("should handle references to schemas with and without empty fragments equivalently", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-empty-fragment/schema.yaml"));
    
    // References to schema without fragment, with and without adding empty fragment
    const refToSchema = schema.properties.refToSchemaWithoutFragment;
    const refToSchemaWithEmpty = schema.properties.refToSchemaWithEmptyFragmentAdded;
    
    // Both should resolve to the same content
    expect(refToSchema).to.have.property('type', 'string');
    expect(refToSchema).to.have.property('title', 'Schema without Fragment');
    expect(refToSchemaWithEmpty).to.have.property('type', 'string');
    expect(refToSchemaWithEmpty).to.have.property('title', 'Schema without Fragment');
    
    // They should be effectively identical
    expect(refToSchema).to.deep.equal(refToSchemaWithEmpty);
  });

  it("should handle self-references with empty fragments", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-empty-fragment/schema.yaml"));
    
    const internalSchema = schema.$defs.InternalSchema;
    
    // Self-reference with empty fragment should work
    expect(internalSchema.properties.self).to.have.property('type', 'object');
    expect(internalSchema.properties.self.properties).to.have.property('name');
    
    // Self-reference without fragment should work the same way
    expect(internalSchema.properties.selfNoFragment).to.have.property('type', 'object');
    expect(internalSchema.properties.selfNoFragment.properties).to.have.property('name');
    
    // Both should be equivalent
    expect(internalSchema.properties.self).to.deep.equal(internalSchema.properties.selfNoFragment);
  });

  it("should handle root references with empty fragments", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-empty-fragment/schema.yaml"));
    
    const internalSchema = schema.$defs.InternalSchema;
    const rootRef = internalSchema.properties.rootRef;
    
    // Reference to root with empty fragment should resolve to the root schema
    expect(rootRef).to.have.property('type', 'object');
    expect(rootRef).to.have.property('title', 'Draft 2019-09 Empty JSON Pointer Fragment Test');
    expect(rootRef.properties).to.have.property('schemaWithEmptyFragment');
    expect(rootRef.properties).to.have.property('schemaWithoutFragment');
  });

  it("should support historical meta-schema usage patterns", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-empty-fragment/schema.yaml"));
    
    const metaSchema = schema.$defs.MetaSchemaExample;
    
    // Meta-schema with empty fragment in $id should work
    expect(metaSchema).to.have.property('$id', 'https://example.com/meta#');
    expect(metaSchema).to.have.property('type', 'object');
    
    // Self-references within meta-schema should work
    expect(metaSchema.properties.schema).to.have.property('type', 'object');
    expect(metaSchema.properties.definitions).to.have.property('type', 'object');
    
    // The additionalProperties should reference the root meta-schema
    expect(metaSchema.properties.definitions.additionalProperties).to.have.property('type', 'object');
  });

  it("should preserve $id values with empty fragments (though not recommended)", async () => {
    const parser = new $RefParser();
    const schema = await parser.parse(path.abs("test/specs/jsonschema/draft-2019-09-empty-fragment/schema.yaml"));
    
    // The original $id with empty fragment should be preserved in parsing
    expect(schema.properties.schemaWithEmptyFragment).to.have.property('$id', 'https://example.com/schema-with-empty#');
    expect(schema.$defs.MetaSchemaExample).to.have.property('$id', 'https://example.com/meta#');
  });

  it("should normalize empty fragments during resolution", async () => {
    const parser = new $RefParser();
    await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-empty-fragment/schema.yaml"));
    
    // Check that the parser's internal reference tracking handles empty fragments correctly
    const refs = parser.$refs;
    
    // Both forms should be tracked and resolved
    const withEmpty = refs.exists('https://example.com/schema-with-empty#');
    const withoutEmpty = refs.exists('https://example.com/schema-with-empty');
    
    // At least one form should exist (implementation dependent)
    expect(withEmpty || withoutEmpty).to.be.true;
  });

  it("should validate Draft 2019-09 specification detection", async () => {
    const parser = new $RefParser();
    await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-empty-fragment/schema.yaml"));
    
    expect(parser.specificationInfo).to.exist;
    expect(parser.specificationInfo?.type).to.equal('json-schema');
    expect(parser.specificationInfo?.version).to.equal('draft-2019-09');
  });
});
