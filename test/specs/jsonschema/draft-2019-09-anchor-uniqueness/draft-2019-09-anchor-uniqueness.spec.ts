import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("Draft 2019-09 $anchor Uniqueness Behavior", () => {
  it("should allow same anchor names with different base URIs", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-uniqueness/valid-uniqueness.yaml"));
    
    // Both schemas should be resolved correctly despite having same anchor names
    expect(schema.properties.refToSchema1).to.have.property('type', 'string');
    expect(schema.properties.refToSchema1).to.have.property('title', 'Schema 1 with common anchor name');
    
    expect(schema.properties.refToSchema2).to.have.property('type', 'integer');
    expect(schema.properties.refToSchema2).to.have.property('title', 'Schema 2 with same anchor name but different base URI');
    
    // They should be different despite same anchor name
    expect(schema.properties.refToSchema1).to.not.deep.equal(schema.properties.refToSchema2);
  });

  it("should handle nested schemas with same anchor names in different base URIs", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-uniqueness/valid-uniqueness.yaml"));
    
    const container = schema.properties.container;
    const nested1Item = container.properties.nested1.properties.item;
    const nested2Item = container.properties.nested2.properties.item;
    
    // Both should resolve but to different types
    expect(nested1Item).to.have.property('type', 'string');
    expect(nested1Item).to.have.property('description', 'Item in nested1');
    
    expect(nested2Item).to.have.property('type', 'boolean');
    expect(nested2Item).to.have.property('description', 'Item in nested2');
  });

  it("should resolve references to schemas with same anchor names but different base URIs", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-uniqueness/valid-uniqueness.yaml"));
    
    // CompanySchema references PersonSchema by anchor
    const companySchema = schema.$defs.CompanySchema;
    const employeeSchema = companySchema.properties.employees.items;
    
    // Should resolve to the PersonSchema (not AnotherPersonSchema)
    expect(employeeSchema).to.have.property('type', 'object');
    expect(employeeSchema.properties).to.have.property('name');
    expect(employeeSchema.properties).to.have.property('age');
    expect(employeeSchema.properties).to.not.have.property('fullName'); // This would be from AnotherPersonSchema
  });

  it("should demonstrate that different base URIs allow anchor reuse", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-uniqueness/valid-uniqueness.yaml"));
    
    // Both PersonSchema and AnotherPersonSchema use "person" anchor
    const personSchema = schema.$defs.PersonSchema;
    const anotherPersonSchema = schema.$defs.AnotherPersonSchema;
    
    // Both should have the same anchor but different content
    expect(personSchema).to.have.property('$anchor', 'person');
    expect(anotherPersonSchema).to.have.property('$anchor', 'person');
    
    // But different base URIs
    expect(personSchema).to.have.property('$id', 'https://example.com/person');
    expect(anotherPersonSchema).to.have.property('$id', 'https://example.com/person-v2');
    
    // And different properties
    expect(personSchema.properties).to.have.property('age');
    expect(anotherPersonSchema.properties).to.have.property('birthDate');
  });

  it("should handle undefined behavior for duplicate anchors in same base URI", async () => {
    const parser = new $RefParser();
    
    try {
      const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-uniqueness/invalid-uniqueness.yaml"));
      
      // If processing succeeds, check what the implementation does with duplicates
      const duplicateTest = schema.properties.duplicateTest1;
      const refToDuplicate = schema.properties.refToDuplicate;
      
      if (duplicateTest && refToDuplicate) {
        // Implementation chose to handle duplicates somehow
        console.log("Implementation handled duplicate anchors without error");
        
        // Check which duplicate "won" - this is implementation-specific
        const firstAnchor = duplicateTest.properties?.first?.$anchor;
        const secondAnchor = duplicateTest.properties?.second?.$anchor;
        
        if (firstAnchor === 'duplicate-anchor' && secondAnchor === 'duplicate-anchor') {
          console.log("Both duplicate anchors preserved");
        }
        
        // Check what the reference resolved to
        if (refToDuplicate.type) {
          console.log(`Reference to duplicate anchor resolved to type: ${refToDuplicate.type}`);
        }
      }
    } catch (error) {
      // Some implementations may throw an error for duplicate anchors
      expect(error).to.be.instanceOf(Error);
      expect(error.message).to.match(/duplicate|anchor|conflict|unique/i);
      console.log("Implementation rejected duplicate anchors with error");
    }
  });

  it("should demonstrate undefined behavior with multiple duplicates in same resource", async () => {
    const parser = new $RefParser();
    
    try {
      const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-uniqueness/invalid-uniqueness.yaml"));
      
      const problematicSchema = schema.$defs?.ProblematicSchema;
      
      if (problematicSchema) {
        // Check how the implementation handled multiple duplicates
        const item1 = problematicSchema.properties?.item1;
        const item2 = problematicSchema.properties?.item2;
        const item3 = problematicSchema.properties?.nested?.properties?.item3;
        
        console.log("Implementation processed schema with multiple duplicate anchors");
        
        // All three have the same anchor name - behavior is undefined
        if (item1?.$anchor === 'item' && item2?.$anchor === 'item' && item3?.$anchor === 'item') {
          console.log("All three duplicate anchors preserved");
        }
      }
    } catch (error) {
      expect(error).to.be.instanceOf(Error);
      console.log("Implementation rejected multiple duplicate anchors");
    }
  });

  it("should handle root-level duplicate anchors", async () => {
    const parser = new $RefParser();
    
    try {
      const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-uniqueness/invalid-uniqueness.yaml"));
      
      const rootDuplicate1 = schema.$defs?.RootDuplicateTest;
      const rootDuplicate2 = schema.$defs?.AnotherRootDuplicate;
      
      if (rootDuplicate1 && rootDuplicate2) {
        // Both have same anchor at root level of same resource
        expect(rootDuplicate1).to.have.property('$anchor', 'root-anchor');
        expect(rootDuplicate2).to.have.property('$anchor', 'root-anchor');
        
        console.log("Implementation allowed root-level duplicate anchors");
      }
    } catch (error) {
      expect(error).to.be.instanceOf(Error);
      console.log("Implementation rejected root-level duplicate anchors");
    }
  });

  it("should validate anchor uniqueness within resource boundaries", async () => {
    const parser = new $RefParser();
    await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-uniqueness/valid-uniqueness.yaml"));
    
    // Check that the parser tracked anchors correctly
    const refs = parser.$refs;
    
    // These should all exist and be distinct due to different base URIs
    expect(refs.exists('https://example.com/schema1#common-name')).to.be.true;
    expect(refs.exists('https://example.com/schema2#common-name')).to.be.true;
    expect(refs.exists('https://example.com/person#person')).to.be.true;
    expect(refs.exists('https://example.com/person-v2#person')).to.be.true;
    expect(refs.exists('https://example.com/company#company')).to.be.true;
  });

  it("should demonstrate the importance of base URI for anchor uniqueness", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-uniqueness/valid-uniqueness.yaml"));
    
    // The key insight: anchor uniqueness is scoped to the base URI
    // Same anchor name + different base URI = different anchors
    // Same anchor name + same base URI = undefined behavior
    
    // This should work because base URIs are different
    const schema1Ref = schema.properties.refToSchema1;
    const schema2Ref = schema.properties.refToSchema2;
    
    expect(schema1Ref.type).to.not.equal(schema2Ref.type);
    expect(schema1Ref.title).to.not.equal(schema2Ref.title);
    
    // This demonstrates that anchors are scoped to their resource
    console.log("Anchor uniqueness is properly scoped to base URI");
  });

  it("should validate Draft 2019-09 specification detection", async () => {
    const parser = new $RefParser();
    await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-uniqueness/valid-uniqueness.yaml"));
    
    expect(parser.specificationInfo).to.exist;
    expect(parser.specificationInfo?.type).to.equal('json-schema');
    expect(parser.specificationInfo?.version).to.equal('draft-2019-09');
  });
});
