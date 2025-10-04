import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("AsyncAPI with JSON Schema Draft 7", () => {
  it("should handle AsyncAPI document referencing JSON Schema Draft 7", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-with-json-schema-draft-7/schema.yaml"));
    
    // Verify AsyncAPI specification detection
    expect(parser.specificationInfo).to.exist;
    expect(parser.specificationInfo?.type).to.equal('asyncapi');
    expect(parser.specificationInfo?.version).to.equal('3.0.0');
    
    // Check that the JSON Schema Draft 7 reference was resolved
    const messagePayload = schema.components.messages.UserCreated.payload.schema;
    expect(messagePayload).to.exist;
    expect(messagePayload).to.have.property('type', 'object');
    expect(messagePayload).to.have.property('properties');
    
    // Verify Draft 7 specific features are preserved
    expect(messagePayload.properties.email).to.have.property('format', 'email');
    expect(messagePayload.properties.age).to.have.property('minimum', 0);
    expect(messagePayload.properties.tags).to.have.property('type', 'array');
    expect(messagePayload.properties.tags.items).to.have.property('type', 'string');
    
    // Check conditional schema (if/then/else - Draft 7 feature)
    expect(messagePayload).to.have.property('if');
    expect(messagePayload).to.have.property('then');
    expect(messagePayload).to.have.property('else');
  });

  it("should handle external JSON Schema Draft 7 references", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-with-json-schema-draft-7/schema.yaml"));
    
    // Check external reference resolution
    const addressSchema = schema.components.messages.UserCreated.payload.schema.properties.address;
    expect(addressSchema).to.exist;
    expect(addressSchema).to.have.property('type', 'object');
    expect(addressSchema.properties).to.have.property('street');
    expect(addressSchema.properties).to.have.property('city');
    expect(addressSchema.properties).to.have.property('country');
    
    // Verify the external file was loaded and detected as Draft 7
    const addressJsonPath = path.abs("test/specs/asyncapi/asyncapi-with-json-schema-draft-7/address-draft7.json");
    const externalSchema = parser.$refs.get(addressJsonPath);
    expect(externalSchema).to.exist;
    expect(externalSchema).to.have.property('$schema', 'http://json-schema.org/draft-07/schema#');
  });
});
