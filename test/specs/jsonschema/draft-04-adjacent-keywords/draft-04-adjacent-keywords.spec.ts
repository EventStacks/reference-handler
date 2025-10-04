import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("Draft 04 Adjacent Keywords", () => {
  it("should ignore adjacent keywords with $ref in Draft 04", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-04-adjacent-keywords/schema.yaml"));
    
    // This test should fail until we implement version-specific adjacent keyword handling
    // In Draft 04, adjacent keywords should be ignored
    expect(schema.properties.person).to.deep.equal({
      type: "object",
      properties: {
        name: { type: "string" },
        age: { type: "integer" }
      }
    });
    
    // The title and description adjacent to $ref should be ignored
    expect(schema.properties.person).to.not.have.property('title');
    expect(schema.properties.person).to.not.have.property('description');
  });
});
