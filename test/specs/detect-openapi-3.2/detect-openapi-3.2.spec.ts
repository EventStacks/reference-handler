import { describe, it } from "vitest";
import $RefParser from "../../../lib/index.js";
import path from "../../utils/path.js";
import { expect } from "vitest";

describe("Detect OpenAPI 3.2", () => {
  it("should detect OpenAPI 3.2 from openapi field", async () => {
    const parser = new $RefParser();
    const schema = await parser.parse(path.abs("test/specs/detect-openapi-3.2/schema.yaml"));
    
    // This test should fail until we implement specification detection
    expect(parser).to.have.property('specificationInfo');
    expect(parser.specificationInfo).to.deep.equal({
      type: 'openapi',
      version: '3.2.0',
      features: {
        supportsAdjacentKeywords: false,
        supportsDynamicRefs: false,
        supportsMultiFormat: false,
        baseUriStrategy: 'self',
        referenceExtensions: ['summary', 'description'],
        definitionsKeyword: 'components'
      }
    });
  });
});
