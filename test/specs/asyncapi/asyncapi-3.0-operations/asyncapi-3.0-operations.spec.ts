import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("AsyncAPI 3.0 Operations", () => {
  it("should support operation-centric model in AsyncAPI 3.0", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-3.0-operations/schema.yaml"));
    
    // This test should fail until we implement AsyncAPI 3.0 operation-centric model
    // Operations should be primary organization in AsyncAPI 3.0
    expect(schema.operations).to.be.an('object');
    expect(schema.operations.onPetCreated).to.have.property('action', 'receive');
    expect(schema.operations.onPetCreated).to.have.property('channel');
    expect(schema.operations.sendPetUpdate).to.have.property('action', 'send');
  });
});
