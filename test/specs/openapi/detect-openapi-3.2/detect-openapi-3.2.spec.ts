import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("Detect OpenAPI 3.2", () => {
  it("should detect OpenAPI 3.2 from openapi field", async () => {
    const parser = new $RefParser();
    const schema = await parser.parse(path.abs("test/specs/openapi/detect-openapi-3.2/schema.yaml"));
    expect(parser.specificationInfo).to.have.property('type', 'openapi');
    expect(parser.specificationInfo).to.have.property('version', '3.2.0');
  });
});
