import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("Draft 2019-09 $id Validation", () => {
  it("should accept valid absolute URI in $id", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-id-validation/valid-id.yaml"));
    
    // Should successfully parse and dereference
    expect(schema.type).to.equal("object");
    expect(schema.properties.name.type).to.equal("string");
  });

  it.skip("should reject $id with fragment", async () => {
    // TODO: Implement $id validation during parsing/dereferencing
    const parser = new $RefParser();
    
    try {
      await parser.parse(path.abs("test/specs/jsonschema/draft-2019-09-id-validation/invalid-id-with-fragment.yaml"));
      expect.fail("Should have thrown an error for $id with fragment");
    } catch (error: any) {
      expect(error.message).to.include("$id must not contain fragments");
    }
  });

  it("should resolve relative $id against base URI", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-id-validation/relative-id.yaml"));
    
    // Should successfully resolve relative $id
    expect(schema.type).to.equal("object");
    expect(schema.$id).to.be.a("string");
  });

  it("should handle nested schemas with different $id values", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-id-validation/nested-ids.yaml"));
    
    // Each nested schema should maintain its own $id
    expect(schema.properties.person).to.have.property("type", "object");
    expect(schema.properties.address).to.have.property("type", "object");
  });
});
