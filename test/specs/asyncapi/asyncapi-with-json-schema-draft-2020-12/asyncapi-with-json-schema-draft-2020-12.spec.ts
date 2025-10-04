import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("AsyncAPI with JSON Schema Draft 2020-12", () => {
  it("should handle AsyncAPI document referencing JSON Schema Draft 2020-12", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-with-json-schema-draft-2020-12/schema.yaml"));
    
    // Verify AsyncAPI specification detection
    expect(parser.specificationInfo).to.exist;
    expect(parser.specificationInfo?.type).to.equal('asyncapi');
    expect(parser.specificationInfo?.version).to.equal('3.0.0');
    
    // Check that the JSON Schema Draft 2020-12 reference was resolved
    const messagePayload = schema.components.messages.OrderCreated.payload.schema;
    expect(messagePayload).to.exist;
    expect(messagePayload).to.have.property('type', 'object');
    expect(messagePayload).to.have.property('properties');
    
    // Verify Draft 2020-12 specific features are preserved
    expect(messagePayload.properties.items).to.have.property('type', 'array');
    expect(messagePayload.properties.total).to.have.property('type', 'number');
    
    // Check prefixItems (Draft 2020-12 feature)
    expect(messagePayload.properties.coordinates).to.have.property('prefixItems');
    expect(messagePayload.properties.coordinates.prefixItems).to.be.an('array');
    expect(messagePayload.properties.coordinates.prefixItems).to.have.length(2);
    
    // Check custom fields structure
    expect(messagePayload.properties.customFields).to.have.property('type', 'object');
    expect(messagePayload.properties.customFields.properties).to.have.property('fieldName');
    expect(messagePayload.properties.customFields.properties).to.have.property('fieldValue');
  });

  it("should handle external JSON Schema Draft 2020-12 references", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-with-json-schema-draft-2020-12/schema.yaml"));
    
    // Check external reference resolution
    const customerSchema = schema.components.messages.OrderCreated.payload.schema.properties.customer;
    expect(customerSchema).to.exist;
    expect(customerSchema).to.have.property('type', 'object');
    expect(customerSchema.properties).to.have.property('id');
    expect(customerSchema.properties).to.have.property('email');
    
    // Verify the external file was loaded and detected as Draft 2020-12
    const customerJsonPath = path.abs("test/specs/asyncapi/asyncapi-with-json-schema-draft-2020-12/customer-draft2020.json");
    const externalSchema = parser.$refs.get(customerJsonPath);
    expect(externalSchema).to.exist;
    expect(externalSchema).to.have.property('$schema', 'https://json-schema.org/draft/2020-12/schema');
  });

  it("should handle $dynamicRef and $dynamicAnchor in Draft 2020-12", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-with-json-schema-draft-2020-12/schema.yaml"));
    
    // Check that $dynamicRef-based references are resolved
    const customFieldsSchema = schema.components.messages.OrderCreated.payload.schema.properties.customFields;
    expect(customFieldsSchema).to.exist;
    expect(customFieldsSchema).to.have.property('type', 'object');
    
    // The $dynamicRef should resolve to the appropriate schema
    expect(customFieldsSchema.properties).to.have.property('fieldName');
    expect(customFieldsSchema.properties).to.have.property('fieldValue');
  });
});
