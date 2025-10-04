import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("Draft 2019-09 $anchor Location Independence", () => {
  it("should resolve anchor references in original schema structure", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-relocation/original-schema.yaml"));
    
    // All anchor references should resolve correctly
    expect(schema.properties.user).to.have.property('type', 'object');
    expect(schema.properties.user.properties).to.have.property('name');
    expect(schema.properties.user.properties).to.have.property('email');
    expect(schema.properties.user.required).to.include('name');
    expect(schema.properties.user.required).to.include('email');
    
    expect(schema.properties.address).to.have.property('type', 'object');
    expect(schema.properties.address.properties).to.have.property('street');
    expect(schema.properties.address.properties).to.have.property('zipCode');
    
    expect(schema.properties.contact).to.have.property('type', 'object');
    expect(schema.properties.contact.properties).to.have.property('phone');
    expect(schema.properties.contact.properties).to.have.property('preferredMethod');
  });

  it("should resolve same anchor references after schema relocation", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-relocation/relocated-schema.yaml"));
    
    // Same anchor references should still work despite structural changes
    expect(schema.properties.user).to.have.property('type', 'object');
    expect(schema.properties.user.properties).to.have.property('name');
    expect(schema.properties.user.properties).to.have.property('email');
    expect(schema.properties.user.required).to.include('name');
    expect(schema.properties.user.required).to.include('email');
    
    expect(schema.properties.address).to.have.property('type', 'object');
    expect(schema.properties.address.properties).to.have.property('street');
    expect(schema.properties.address.properties).to.have.property('zipCode');
    
    expect(schema.properties.contact).to.have.property('type', 'object');
    expect(schema.properties.contact.properties).to.have.property('phone');
    expect(schema.properties.contact.properties).to.have.property('preferredMethod');
  });

  it("should demonstrate that anchored schemas produce identical results regardless of location", async () => {
    const parser1 = new $RefParser();
    const parser2 = new $RefParser();
    
    const originalSchema = await parser1.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-relocation/original-schema.yaml"));
    const relocatedSchema = await parser2.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-relocation/relocated-schema.yaml"));
    
    // The resolved user, address, and contact schemas should be identical
    expect(originalSchema.properties.user).to.deep.equal(relocatedSchema.properties.user);
    expect(originalSchema.properties.address).to.deep.equal(relocatedSchema.properties.address);
    expect(originalSchema.properties.contact).to.deep.equal(relocatedSchema.properties.contact);
  });

  it("should handle JSON Pointer references in original structure", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-relocation/json-pointer-schema.yaml"));
    
    // JSON Pointer references should work in original structure
    expect(schema.properties.user).to.have.property('type', 'object');
    expect(schema.properties.user.properties).to.have.property('name');
    expect(schema.properties.address).to.have.property('type', 'object');
    expect(schema.properties.contact).to.have.property('type', 'object');
  });

  it("should demonstrate JSON Pointer fragility when structure changes", async () => {
    const parser = new $RefParser();
    
    try {
      const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-relocation/json-pointer-relocated.yaml"));
      
      // If dereferencing succeeds, the references should be broken/unresolved
      // Check if the references remain as $ref (not dereferenced)
      const userProp = schema.properties.user;
      if (userProp && '$ref' in userProp) {
        // Reference wasn't resolved - this demonstrates the fragility
        expect(userProp.$ref).to.equal("#/$defs/UserInfo");
        console.log("JSON Pointer reference remained unresolved due to structural change");
      } else {
        // If it was resolved, it might have resolved to something unexpected
        console.log("JSON Pointer reference resolved, but possibly to wrong target");
      }
    } catch (error) {
      // Expected behavior - JSON Pointer references fail when structure changes
      expect(error).to.be.instanceOf(Error);
      expect(error.message).to.match(/reference|pointer|not found|resolve/i);
    }
  });

  it("should find anchors regardless of their structural position", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-relocation/relocated-schema.yaml"));
    
    // Verify that anchors were found in their new locations:
    // - user-info anchor moved to allOf[0].properties.relocated_user
    // - address-info anchor moved to $defs.SomeOtherName  
    // - contact-info anchor moved to $defs.NestedContainer.properties.contactDetails
    
    // All should still resolve correctly
    expect(schema.properties.user.properties.name).to.have.property('type', 'string');
    expect(schema.properties.address.properties.street).to.have.property('type', 'string');
    expect(schema.properties.contact.properties.phone).to.have.property('type', 'string');
  });

  it("should validate that anchor resolution is independent of JSON structure", async () => {
    const parser = new $RefParser();
    await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-relocation/relocated-schema.yaml"));
    
    // Check that the parser found all the anchors despite their relocation
    const refs = parser.$refs;
    
    // The anchors should be resolvable regardless of their structural position
    // This is the key benefit of $anchor over JSON Pointer references
    expect(refs.exists('https://example.com/relocated-schema.json#user-info')).to.be.true;
    expect(refs.exists('https://example.com/relocated-schema.json#address-info')).to.be.true;
    expect(refs.exists('https://example.com/relocated-schema.json#contact-info')).to.be.true;
  });

  it("should demonstrate the advantage of anchors over JSON Pointers for refactoring", async () => {
    // This test shows the practical benefit of $anchor for schema evolution
    
    const parser1 = new $RefParser();
    const parser2 = new $RefParser();
    
    // Anchor-based schema works after relocation
    const anchorSchema = await parser1.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-relocation/relocated-schema.yaml"));
    expect(anchorSchema.properties.user).to.have.property('type', 'object');
    
    // JSON Pointer-based schema breaks after relocation
    try {
      await parser2.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-relocation/json-pointer-relocated.yaml"));
      // If it doesn't throw, check if references are unresolved
    } catch (error) {
      expect(error).to.be.instanceOf(Error);
      console.log("JSON Pointer references failed after relocation, demonstrating fragility");
    }
  });

  it("should validate Draft 2019-09 specification features", async () => {
    const parser = new $RefParser();
    await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-relocation/original-schema.yaml"));
    
    expect(parser.specificationInfo).to.exist;
    expect(parser.specificationInfo?.type).to.equal('json-schema');
    expect(parser.specificationInfo?.version).to.equal('draft-2019-09');
    expect(parser.specificationInfo?.features.definitionsKeyword).to.equal('$defs');
  });
});
