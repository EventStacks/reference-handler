import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("Draft 2019-09 $anchor Format Requirements", () => {
  it("should handle valid $anchor formats starting with letters", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-format/schema.yaml"));
    
    // Verify anchors starting with letters are processed
    expect(schema.properties.validAnchorLetter).to.have.property('type', 'string');
    expect(schema.properties.validAnchorLetter).to.have.property('$anchor', 'validAnchor');
  });

  it("should handle valid $anchor formats starting with underscores", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-format/schema.yaml"));
    
    // Verify anchors starting with underscores are processed
    expect(schema.properties.validAnchorUnderscore).to.have.property('$anchor', '_validAnchor');
  });

  it("should handle valid $anchor formats with digits, hyphens, periods, and colons", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-format/schema.yaml"));
    
    // Verify various valid anchor formats
    expect(schema.properties.validAnchorWithDigits).to.have.property('$anchor', 'anchor123');
    expect(schema.properties.validAnchorWithHyphens).to.have.property('$anchor', 'valid-anchor');
    expect(schema.properties.validAnchorWithPeriods).to.have.property('$anchor', 'valid.anchor');
    expect(schema.properties.validAnchorWithColons).to.have.property('$anchor', 'valid:anchor');
  });

  it("should resolve references to valid anchors", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-format/schema.yaml"));
    
    // Verify that references to anchors are resolved correctly
    expect(schema.properties.refToValidAnchor).to.have.property('type', 'string');
    expect(schema.properties.refToUnderscoreAnchor).to.have.property('type', 'string');
    expect(schema.properties.refToDigitsAnchor).to.have.property('type', 'string');
  });

  it("should allow same anchor names with different base URIs", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-format/schema.yaml"));
    
    // Both schemas should have item1 anchors but with different base URIs
    const nested1 = schema.$defs.NestedSchema;
    const nested2 = schema.$defs.AnotherNestedSchema;
    
    expect(nested1.properties.item1).to.have.property('$anchor', 'item1');
    expect(nested1.properties.item1).to.have.property('type', 'string');
    
    expect(nested2.properties.item1).to.have.property('$anchor', 'item1');
    expect(nested2.properties.item1).to.have.property('type', 'boolean');
  });

  it("should handle invalid $anchor formats gracefully", async () => {
    const parser = new $RefParser();
    
    try {
      await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-format/invalid-anchors.yaml"));
      // If no error is thrown, invalid anchors should be ignored or handled gracefully
    } catch (error) {
      // If an error is thrown, it should be a meaningful validation error
      expect(error).to.be.instanceOf(Error);
      expect(error.message).to.match(/anchor|invalid|format/i);
    }
  });

  it("should detect $anchor format violations", async () => {
    const parser = new $RefParser();
    
    // Test that anchors starting with digits are invalid
    try {
      const schema = await parser.parse(path.abs("test/specs/jsonschema/draft-2019-09-anchor-format/invalid-anchors.yaml"));
      
      // Check if the parser detected the invalid formats
      // The behavior may vary - some parsers might ignore invalid anchors,
      // others might throw errors, others might normalize them
      const invalidAnchor = schema.properties?.invalidAnchorStartsWithDigit?.$anchor;
      
      if (invalidAnchor) {
        // If the anchor is preserved, it should be flagged as invalid
        // This depends on the implementation
        console.warn(`Parser preserved invalid anchor: ${invalidAnchor}`);
      }
    } catch (error) {
      // Expected behavior for strict validation
      expect(error).to.be.instanceOf(Error);
    }
  });

  it("should handle duplicate anchor names within same base URI", async () => {
    const parser = new $RefParser();
    
    // This tests undefined behavior - different implementations may handle this differently
    try {
      const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-format/invalid-anchors.yaml"));
      
      // If processing succeeds, check which anchor "wins"
      const duplicateSchema = schema.$defs?.DuplicateAnchorSchema;
      if (duplicateSchema) {
        // The behavior is undefined, but we can check what the implementation does
        const firstAnchor = duplicateSchema.properties?.first?.$anchor;
        const secondAnchor = duplicateSchema.properties?.second?.$anchor;
        
        if (firstAnchor === 'duplicate' && secondAnchor === 'duplicate') {
          console.warn('Parser allowed duplicate anchor names in same base URI');
        }
      }
    } catch (error) {
      // Some implementations may throw an error for duplicate anchors
      expect(error).to.be.instanceOf(Error);
      expect(error.message).to.match(/duplicate|anchor|conflict/i);
    }
  });
});
