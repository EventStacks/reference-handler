import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("OpenAPI 2.0 Circular References", () => {
  it("should handle circular references in definitions", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-2.0-circular/schema.yaml"));
    
    // Person references Address, Address references Person (circular)
    const person = schema.paths['/person'].get.responses['200'].schema;
    expect(person).to.be.an('object');
    expect(person.properties.name).to.exist;
    expect(person.properties.address).to.exist;
    expect(person.properties.address.properties).to.exist;
    expect(person.properties.address.properties.resident).to.exist;
    
    // Check circular reference is maintained
    expect(person.properties.address.properties.resident).to.equal(person);
  });

  it("should handle self-referential schemas", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-2.0-circular/schema.yaml"));
    
    // Node references itself (tree structure)
    const node = schema.paths['/tree'].get.responses['200'].schema;
    expect(node).to.be.an('object');
    expect(node.properties.value).to.exist;
    expect(node.properties.children).to.exist;
    expect(node.properties.children.items).to.equal(node);
  });

  it("should preserve allOf with circular references", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-2.0-circular/schema.yaml"));
    
    // Employee extends Person
    const employee = schema.paths['/employee'].get.responses['200'].schema;
    expect(employee).to.be.an('object');
    expect(employee.allOf).to.be.an('array');
    expect(employee.allOf).to.have.lengthOf(2);
  });
});

