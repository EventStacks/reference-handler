import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("OpenAPI 2.0 Definitions", () => {
  it("should use 'definitions' for schema definitions in OpenAPI 2.0", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-2.0-definitions/schema.yaml"));
    
    // This test should fail until we implement OpenAPI 2.0 specific handling
    expect(schema.definitions).to.be.an('object');
    expect(schema.definitions.Pet).to.have.property('type', 'object');
    expect(schema.definitions.Pet).to.have.property('properties');
  });
});
