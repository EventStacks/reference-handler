import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";
import { specificationDetector } from "../../../../lib/specification/detector.js";

describe("Draft 2019-09 Specification Detection", () => {
  it("should detect Draft 2019-09 from $schema field", async () => {
    const parser = new $RefParser();
    const schema = await parser.parse(path.abs("test/specs/jsonschema/draft-2019-09-detection/schema.yaml"));
    
    // Should detect as JSON Schema Draft 2019-09
    const detected = specificationDetector.detect(schema);
    expect(detected.type).to.equal("json-schema");
    expect(detected.version).to.equal("draft-2019-09");
    expect(detected.features.supportsAdjacentKeywords).to.be.true;
    expect(detected.features.supportsDynamicRefs).to.be.true;
    expect(detected.features.definitionsKeyword).to.equal("$defs");
  });

  it("should handle Draft 2019-09 features correctly", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/jsonschema/draft-2019-09-detection/schema.yaml"));
    
    // Should successfully process Draft 2019-09 specific features
    expect(schema.properties.person).to.have.property("type", "object");
    expect(schema.properties.personWithKeywords).to.have.property("title", "Person with Extra Keywords");
  });

  it("should differentiate from other JSON Schema versions", () => {
    const draft07Schema = {
      $schema: "https://json-schema.org/draft-07/schema#",
      type: "object"
    };
    
    const draft201909Schema = {
      $schema: "https://json-schema.org/draft/2019-09/schema",
      type: "object"
    };
    
    const detected07 = specificationDetector.detect(draft07Schema);
    const detected201909 = specificationDetector.detect(draft201909Schema);
    
    expect(detected07.version).to.equal("draft-07");
    expect(detected07.features.supportsAdjacentKeywords).to.be.false;
    
    expect(detected201909.version).to.equal("draft-2019-09");
    expect(detected201909.features.supportsAdjacentKeywords).to.be.true;
  });

  it("should handle schemas without explicit $schema (default to 2019-09)", () => {
    const schemaWithoutVersion = {
      type: "object",
      properties: {
        name: { type: "string" }
      },
      $anchor: "test-anchor"  // This is a 2019-09 feature
    };
    
    const detected = specificationDetector.detect(schemaWithoutVersion);
    expect(detected.type).to.equal("json-schema");
    expect(detected.version).to.equal("draft-2019-09");
  });
});
