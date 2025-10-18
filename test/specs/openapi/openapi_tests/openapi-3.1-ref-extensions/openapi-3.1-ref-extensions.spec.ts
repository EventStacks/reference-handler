import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("OpenAPI 3.1 Reference Extensions", () => {
  it("should support reference extensions (summary, description) in OpenAPI 3.1", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.1-ref-extensions/schema.yaml"));
    
    // This test should fail until we implement OpenAPI 3.1 reference extensions
    // Reference extensions should be processed in OpenAPI 3.1
    const responseSchema = schema.paths['/pets'].get.responses['200'].content['application/json'].schema;
    expect(responseSchema).to.have.property('type', 'array');
    expect(responseSchema).to.have.property('summary', 'List of pets');
    expect(responseSchema).to.have.property('description', 'An array containing pet objects');
  });
});
