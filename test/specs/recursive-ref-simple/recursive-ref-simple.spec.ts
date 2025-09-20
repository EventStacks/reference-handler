import { describe, it } from "vitest";
import $RefParser from "../../../lib/index.js";
import path from "../../utils/path.js";
import { expect } from "vitest";

describe("Simple Recursive Reference", () => {
  it("should resolve $recursiveRef to the nearest $recursiveAnchor", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/recursive-ref-simple/schema.yaml"));
    
    // This test should fail until we implement $recursiveRef resolution
    expect(schema.properties.tree).to.have.property('properties');
    expect(schema.properties.tree.properties.children).to.have.property('items');
    
    // The recursive reference should resolve to the tree definition itself
    expect(schema.properties.tree.properties.children.items).to.equal(schema.properties.tree);
  });
});
