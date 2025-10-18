import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("AsyncAPI with Mixed Nested References", () => {
  it("should handle AsyncAPI document with mixed schema type references", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-mixed-nested-refs/schema.yaml"));
    
    // Verify AsyncAPI specification detection
    expect(parser.specificationInfo).to.exist;
    expect(parser.specificationInfo?.type).to.equal('asyncapi');
    expect(parser.specificationInfo?.version).to.equal('3.0.0');
    
    // Check that all different schema types were resolved
    const eventPayload = schema.components.messages.MixedEvent.payload.schema;
    expect(eventPayload).to.exist;
    expect(eventPayload).to.have.property('type', 'object');
    expect(eventPayload).to.have.property('properties');
    
    // Verify JSON Schema Draft 7 reference
    const userProfile = eventPayload.properties.userProfile;
    expect(userProfile).to.exist;
    expect(userProfile).to.have.property('type', 'object');
    expect(userProfile.properties).to.have.property('email');
    expect(userProfile.properties.email).to.have.property('format', 'email');
    
    // Verify JSON Schema Draft 2019-09 reference
    const productInfo = eventPayload.properties.productInfo;
    expect(productInfo).to.exist;
    expect(productInfo).to.have.property('type', 'object');
    expect(productInfo).to.have.property('unevaluatedProperties', false);
    
    // Verify JSON Schema Draft 2020-12 reference
    const orderDetails = eventPayload.properties.orderDetails;
    expect(orderDetails).to.exist;
    expect(orderDetails).to.have.property('type', 'object');
    expect(orderDetails.properties.coordinates).to.have.property('prefixItems');
    
    // Verify OpenAPI schema reference
    const apiResponse = eventPayload.properties.apiResponse;
    expect(apiResponse).to.exist;
    expect(apiResponse).to.have.property('type', 'object');
    expect(apiResponse.properties).to.have.property('statusCode');
  });

  it("should handle nested references within mixed schema types", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-mixed-nested-refs/schema.yaml"));
    
    // Check deeply nested references
    const eventPayload = schema.components.messages.MixedEvent.payload.schema;
    
    // Draft 7 schema with nested address reference
    const userAddress = eventPayload.properties.userProfile.properties.address;
    expect(userAddress).to.exist;
    expect(userAddress).to.have.property('type', 'object');
    expect(userAddress.properties).to.have.property('street');
    
    // Draft 2019-09 schema with dependent schemas
    const productMetadata = eventPayload.properties.productInfo.properties.metadata;
    expect(productMetadata).to.exist;
    expect(productMetadata).to.have.property('type', 'object');
    
    // Draft 2020-12 schema with $dynamicRef
    const customFields = eventPayload.properties.orderDetails.properties.customFields;
    expect(customFields).to.exist;
    expect(customFields).to.have.property('type', 'object');
    
    // OpenAPI schema with component reference
    const errorDetails = eventPayload.properties.apiResponse.properties.error;
    expect(errorDetails).to.exist;
    expect(errorDetails).to.have.property('type', 'object');
    expect(errorDetails.properties).to.have.property('code');
    expect(errorDetails.properties).to.have.property('message');
  });

  it("should preserve schema-specific features across mixed references", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-mixed-nested-refs/schema.yaml"));
    
    const eventPayload = schema.components.messages.MixedEvent.payload.schema;
    
    // Draft 7: if/then/else conditional
    const userProfile = eventPayload.properties.userProfile;
    expect(userProfile).to.have.property('if');
    expect(userProfile).to.have.property('then');
    expect(userProfile).to.have.property('else');
    
    // Draft 2019-09: unevaluatedProperties and dependentSchemas
    const productInfo = eventPayload.properties.productInfo;
    expect(productInfo).to.have.property('unevaluatedProperties', false);
    expect(productInfo).to.have.property('dependentSchemas');
    
    // Draft 2020-12: prefixItems
    const orderDetails = eventPayload.properties.orderDetails;
    expect(orderDetails.properties.coordinates).to.have.property('prefixItems');
    
    // OpenAPI: readOnly properties and format validations
    const apiResponse = eventPayload.properties.apiResponse;
    expect(apiResponse.properties.timestamp).to.have.property('readOnly', true);
  });
});
