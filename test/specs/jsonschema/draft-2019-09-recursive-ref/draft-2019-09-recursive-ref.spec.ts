import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("Draft 2019-09 $recursiveRef Support", () => {
  it("should handle $recursiveRef with $recursiveAnchor", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-recursive-ref/schema.yaml"));
    
    // Should handle recursive references correctly
    expect(schema.properties.tree).to.have.property("type", "object");
    expect(schema.properties.tree.properties.children).to.have.property("type", "array");
    
    // The recursive reference should be resolved
    expect(schema.properties.tree.properties.children.items).to.have.property("$recursiveAnchor", true);
    expect(schema.properties.tree.properties.children.items).to.have.property("type", "object");
  });

  it("should handle nested recursive structures", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-recursive-ref/nested.yaml"));
    
    // Should handle nested recursive references
    expect(schema.properties.node).to.have.property("type", "object");
    expect(schema.properties.node.properties.value).to.have.property("type", "string");
    expect(schema.properties.node.properties.children).to.have.property("type", "array");
  });
});

