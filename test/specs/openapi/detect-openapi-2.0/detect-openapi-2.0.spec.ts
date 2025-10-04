import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("Detect OpenAPI 2.0", () => {
  it("should detect OpenAPI 2.0 from swagger field", async () => {
    const parser = new $RefParser();
    const schema = await parser.parse(path.abs("test/specs/openapi/detect-openapi-2.0/schema.yaml"));
    
    // This test should fail until we implement specification detection
    expect(parser).to.have.property('specificationInfo');
    expect(parser.specificationInfo).to.deep.equal({
      type: 'openapi',
      version: '2.0',
      features: {
        supportsAdjacentKeywords: false,
        supportsDynamicRefs: false,
        supportsMultiFormat: false,
        baseUriStrategy: 'document',
        referenceExtensions: [],
        definitionsKeyword: 'definitions'
      }
    });
  });
});
