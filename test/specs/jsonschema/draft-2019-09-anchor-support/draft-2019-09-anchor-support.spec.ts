import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("Draft 2019-09 $anchor Support", () => {
  it("should resolve $anchor references correctly", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-support/schema.yaml"));
    
    // The person property should be resolved from the $anchor reference
    expect(schema.properties.person).to.deep.equal({
      $anchor: "person-def",
      type: "object",
      properties: {
        name: { type: "string" },
        age: { type: "integer", minimum: 0 }
      },
      required: ["name"]
    });
  });

  it("should handle multiple $anchor references in the same document", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-support/schema.yaml"));
    
    // Both person and address should be resolved from their respective $anchor references
    expect(schema.properties.address).to.deep.equal({
      $anchor: "address-def",
      type: "object",
      properties: {
        street: { type: "string" },
        city: { type: "string" },
        zipCode: { type: "string", pattern: "^[0-9]{5}$" }
      },
      required: ["street", "city"]
    });
  });

  it("should distinguish between $anchor and JSON Pointer references", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-support/schema.yaml"));
    
    // The company property uses a JSON Pointer reference, not an anchor
    expect(schema.properties.company).to.deep.equal({
      type: "object",
      properties: {
        name: { type: "string" },
        employees: {
          type: "array",
          items: { type: "string" }
        }
      }
    });
  });

  it("should handle nested $anchor references", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-anchor-support/schema.yaml"));
    
    // The employee property should resolve the nested anchor reference
    expect(schema.properties.employee).to.deep.equal({
      type: "object",
      properties: {
        personalInfo: {
          $anchor: "person-def",
          type: "object",
          properties: {
            name: { type: "string" },
            age: { type: "integer", minimum: 0 }
          },
          required: ["name"]
        },
        workInfo: {
          $anchor: "work-info",
          type: "object",
          properties: {
            department: { type: "string" },
            salary: { type: "number", minimum: 0 }
          }
        }
      }
    });
  });
});
