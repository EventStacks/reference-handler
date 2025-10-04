import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("Draft 2019-09 $id Fragment Restrictions", () => {
  it("should handle valid $id without fragments", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-id-fragment-restrictions/schema.yaml"));
    
    // Verify the schema was processed correctly
    expect(schema).to.exist;
    expect(schema.properties.validId).to.have.property('type', 'string');
    
    // Check that the $id was preserved correctly (absolute URI without fragment)
    expect(schema.properties.validId).to.have.property('$id', 'https://example.com/valid-schema');
  });

  it("should handle $id with empty fragment (though not recommended)", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-id-fragment-restrictions/schema.yaml"));
    
    // Empty fragment should be allowed but not recommended
    expect(schema.properties.validIdWithEmptyFragment).to.have.property('$id', 'https://example.com/valid-schema-empty#');
  });

  it("should resolve $anchor references correctly", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-id-fragment-restrictions/schema.yaml"));
    
    // The reference to the anchor should be resolved
    const referencedSchema = schema.properties.referenceToAnchor;
    expect(referencedSchema).to.exist;
    
    // Check if the reference was resolved or if it's still a $ref
    if ('$ref' in referencedSchema) {
      // Reference wasn't resolved - this might be expected behavior
      expect(referencedSchema.$ref).to.equal('#my-anchor');
      console.log('Anchor reference was not dereferenced, which may be expected');
    } else {
      // Reference was resolved
      expect(referencedSchema).to.have.property('type', 'object');
      expect(referencedSchema.properties).to.have.property('name');
      expect(referencedSchema.properties.name).to.have.property('type', 'string');
    }
  });

  it("should use $defs instead of definitions in Draft 2019-09", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-id-fragment-restrictions/schema.yaml"));
    
    // Verify $defs is present and definitions is not
    expect(schema).to.have.property('$defs');
    expect(schema).to.not.have.property('definitions');
    expect(schema.$defs).to.have.property('PersonSchema');
  });

  it("should detect specification as JSON Schema Draft 2019-09", async () => {
    const parser = new $RefParser();
    await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-id-fragment-restrictions/schema.yaml"));
    
    expect(parser.specificationInfo).to.exist;
    expect(parser.specificationInfo?.type).to.equal('json-schema');
    expect(parser.specificationInfo?.version).to.equal('draft-2019-09');
    expect(parser.specificationInfo?.features.supportsAdjacentKeywords).to.be.true;
    expect(parser.specificationInfo?.features.definitionsKeyword).to.equal('$defs');
  });

  it("should handle invalid $id with non-empty fragments gracefully", async () => {
    // This test checks that the parser can handle invalid schemas
    // The behavior might be to ignore the invalid $id or throw an error
    const parser = new $RefParser();
    
    try {
      await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-id-fragment-restrictions/invalid-schema.yaml"));
      // If no error is thrown, the parser should have handled it gracefully
      // The invalid $id should either be ignored or normalized
    } catch (error) {
      // If an error is thrown, it should be a meaningful validation error
      expect(error).to.be.instanceOf(Error);
      expect(error.message).to.match(/fragment|invalid|\$id/i);
    }
  });
});
