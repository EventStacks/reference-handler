import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("Detect JSON Schema Draft 2020-12", () => {
  it("should detect JSON Schema Draft 2020-12 from $schema field", async () => {
    const parser = new $RefParser();
    const schema = await parser.parse(path.abs("test/specs/jsonschema/detect-json-schema-draft-2020-12/schema.yaml"));
    
    // This test should fail until we implement specification detection
    expect(parser).to.have.property('specificationInfo');
    expect(parser.specificationInfo).to.deep.equal({
      type: 'json-schema',
      version: 'draft-2020-12',
      features: {
        supportsAdjacentKeywords: true,
        supportsDynamicRefs: true,
        supportsMultiFormat: false,
        baseUriStrategy: 'id',
        referenceExtensions: [],
        definitionsKeyword: '$defs'
      }
    });
  });
});
