import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("Draft 2019-09 $ref with Adjacent Keywords", () => {
  it("should merge $ref with adjacent keywords (allOf-like behavior)", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-ref-with-keywords/schema.yaml"));
    
    // The person property should have both the referenced schema and additional properties
    expect(schema.properties.person).to.deep.equal({
      type: "object",
      title: "Person Schema",
      description: "A person with additional constraints",
      properties: {
        name: { type: "string" },
        age: { type: "integer" }
      },
      required: ["name"],
      additionalProperties: false
    });
  });

  it("should handle $ref with type constraints", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-ref-with-keywords/schema.yaml"));
    
    
    // The employee should have the allOf structure with additional properties
    expect(schema.properties.employee).to.have.property("allOf");
    expect(schema.properties.employee.allOf[0]).to.have.property("type", "object");
    expect(schema.properties.employee).to.have.property("properties");
    expect(schema.properties.employee.properties.employeeId).to.have.property("type", "string");
    expect(schema.properties.employee).to.have.property("required");
    expect(schema.properties.employee.required).to.include("employeeId");
  });

  it("should merge $ref with validation keywords", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-ref-with-keywords/schema.yaml"));
    
    // The constrainedString should combine the base string with additional constraints
    expect(schema.properties.constrainedString).to.deep.equal({
      type: "string",
      minLength: 5,
      maxLength: 100,
      pattern: "^[A-Za-z]+$"
    });
  });

  it("should handle $ref with conditional keywords", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-ref-with-keywords/schema.yaml"));
    
    // The conditionalPerson should have the if/then/else logic combined with the reference
    expect(schema.properties.conditionalPerson).to.have.property("type", "object");
    expect(schema.properties.conditionalPerson).to.have.property("if");
    expect(schema.properties.conditionalPerson).to.have.property("then");
    expect(schema.properties.conditionalPerson).to.have.property("properties");
  });

  it("should preserve original property precedence", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-ref-with-keywords/schema.yaml"));
    
    // The overriddenPerson should have the local title override the referenced one
    expect(schema.properties.overriddenPerson).to.deep.equal({
      type: "object",
      title: "Overridden Title",  // This should override the referenced title
      properties: {
        name: { type: "string" },
        age: { type: "integer" }
      },
      required: ["name"],
      description: "Additional description"
    });
  });
});
