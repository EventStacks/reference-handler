import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("Draft 2019-09 Adjacent Keywords", () => {
  it("should process adjacent keywords with $ref in Draft 2019-09", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-adjacent-keywords/schema.yaml"));
    
    // This test should fail until we implement version-specific adjacent keyword handling
    // In Draft 2019-09, adjacent keywords should be processed
    expect(schema.properties.person).to.deep.equal({
      type: "object",
      title: "Person Schema",
      description: "A person object",
      properties: {
        name: { type: "string" },
        age: { type: "integer" }
      }
    });
  });
});
