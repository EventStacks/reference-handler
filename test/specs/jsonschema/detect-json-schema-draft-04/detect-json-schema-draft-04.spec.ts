import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("Detect JSON Schema Draft 04", () => {
  it("should detect JSON Schema Draft 04 from $schema field", async () => {
    const parser = new $RefParser();
    const schema = await parser.parse(path.abs("test/specs/jsonschema/detect-json-schema-draft-04/schema.yaml"));
    
    // This test should fail until we implement specification detection
    expect(parser).to.have.property('specificationInfo');
    expect(parser.specificationInfo).to.deep.equal({
      type: 'json-schema',
      version: 'draft-04',
      features: {
        supportsAdjacentKeywords: false,
        supportsDynamicRefs: false,
        supportsMultiFormat: false,
        baseUriStrategy: 'id',
        referenceExtensions: [],
        definitionsKeyword: 'definitions'
      }
    });
  });
});
