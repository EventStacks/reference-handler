import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("Draft 2020-12 Dynamic Reference", () => {
  it("should support $dynamicRef in Draft 2020-12", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2020-12-dynamic-ref/schema.yaml"));
    
    // This test should fail until we implement $dynamicRef resolution
    // Should resolve $dynamicRef correctly
    expect(schema.properties.tree).to.have.property('properties');
    expect(schema.properties.tree.properties.children).to.have.property('items');
    
    // Dynamic reference resolution should work with $dynamicAnchor
    expect(schema.properties.tree.properties.children.items).to.equal(schema.properties.tree);
  });
});
