import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("Detect AsyncAPI 3.0", () => {
  it("should detect AsyncAPI 3.0 from asyncapi field", async () => {
    const parser = new $RefParser();
    const schema = await parser.parse(path.abs("test/specs/asyncapi/detect-asyncapi-3.0/schema.yaml"));
    
    expect(parser.specificationInfo).to.have.property('type', 'asyncapi');
    expect(parser.specificationInfo).to.have.property('version', '3.0.0');
  });
});
