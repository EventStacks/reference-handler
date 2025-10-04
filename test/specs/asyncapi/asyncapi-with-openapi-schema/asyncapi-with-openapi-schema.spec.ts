import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("AsyncAPI with OpenAPI Schema", () => {
  it("should handle AsyncAPI document referencing OpenAPI 3.1 schemas", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-with-openapi-schema/schema.yaml"));
    
    // Verify AsyncAPI specification detection
    expect(parser.specificationInfo).to.exist;
    expect(parser.specificationInfo?.type).to.equal('asyncapi');
    expect(parser.specificationInfo?.version).to.equal('3.0.0');
    
    // Check that the OpenAPI schema reference was resolved
    const messagePayload = schema.components.messages.APIEventReceived.payload.schema;
    expect(messagePayload).to.exist;
    expect(messagePayload).to.have.property('type', 'object');
    expect(messagePayload).to.have.property('properties');
    
    // Verify OpenAPI-specific features are preserved
    expect(messagePayload.properties.endpoint).to.have.property('type', 'string');
    expect(messagePayload.properties.method).to.have.property('enum');
    expect(messagePayload.properties.method.enum).to.include('GET');
    expect(messagePayload.properties.method.enum).to.include('POST');
    
    // Check response schema from OpenAPI
    expect(messagePayload.properties.response).to.have.property('type', 'object');
    expect(messagePayload.properties.response.properties).to.have.property('statusCode');
    expect(messagePayload.properties.response.properties).to.have.property('headers');
    expect(messagePayload.properties.response.properties).to.have.property('body');
  });

  it("should handle external OpenAPI schema references", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-with-openapi-schema/schema.yaml"));
    
    // Check external OpenAPI reference resolution
    const apiSpecSchema = schema.components.messages.APIEventReceived.payload.schema.properties.apiSpec;
    expect(apiSpecSchema).to.exist;
    // The OpenAPI document is referenced as-is, so it has openapi, info, paths properties
    expect(apiSpecSchema).to.have.property('openapi');
    expect(apiSpecSchema).to.have.property('info');
    expect(apiSpecSchema).to.have.property('paths');
    
    // Verify the external OpenAPI file was loaded
    const openApiPath = path.abs("test/specs/asyncapi/asyncapi-with-openapi-schema/api-spec.yaml");
    const externalSchema = parser.$refs.get(openApiPath);
    expect(externalSchema).to.exist;
    expect(externalSchema).to.have.property('openapi');
    expect(externalSchema.openapi).to.match(/^3\./);
  });

  it("should handle OpenAPI components and references", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-with-openapi-schema/schema.yaml"));
    
    // Check that OpenAPI component references are resolved
    const errorSchema = schema.components.messages.APIEventReceived.payload.schema.properties.error;
    expect(errorSchema).to.exist;
    expect(errorSchema).to.have.property('type', 'object');
    expect(errorSchema.properties).to.have.property('code');
    expect(errorSchema.properties).to.have.property('message');
    expect(errorSchema.properties).to.have.property('details');
    
    // Verify OpenAPI-style error structure
    expect(errorSchema.properties.code).to.have.property('type', 'integer');
    expect(errorSchema.properties.message).to.have.property('type', 'string');
  });
});
