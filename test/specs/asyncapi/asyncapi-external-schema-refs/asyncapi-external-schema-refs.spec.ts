import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("AsyncAPI with External Schema References", () => {
  it("should handle AsyncAPI document with external references to different schema types", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-external-schema-refs/schema.yaml"));
    
    // Verify AsyncAPI specification detection
    expect(parser.specificationInfo).to.exist;
    expect(parser.specificationInfo?.type).to.equal('asyncapi');
    expect(parser.specificationInfo?.version).to.equal('3.0.0');
    
    // Check that all external references were resolved
    const eventPayload = schema.components.messages.ExternalRefsEvent.payload.schema;
    expect(eventPayload).to.exist;
    expect(eventPayload).to.have.property('type', 'object');
    expect(eventPayload).to.have.property('properties');
    
    // Verify external JSON Schema Draft 7 reference
    const userSchema = eventPayload.properties.user;
    expect(userSchema).to.exist;
    expect(userSchema).to.have.property('type', 'object');
    expect(userSchema.properties).to.have.property('email');
    expect(userSchema.properties.email).to.have.property('format', 'email');
    
    // Verify external JSON Schema Draft 2019-09 reference
    const productSchema = eventPayload.properties.product;
    expect(productSchema).to.exist;
    expect(productSchema).to.have.property('type', 'object');
    expect(productSchema).to.have.property('unevaluatedProperties', false);
    
    // Verify external JSON Schema Draft 2020-12 reference
    const orderSchema = eventPayload.properties.order;
    expect(orderSchema).to.exist;
    expect(orderSchema).to.have.property('type', 'object');
    expect(orderSchema.properties.items).to.have.property('prefixItems');
    
    // Verify external OpenAPI schema reference
    const apiDataSchema = eventPayload.properties.apiData;
    expect(apiDataSchema).to.exist;
    expect(apiDataSchema).to.have.property('type', 'object');
    expect(apiDataSchema.properties).to.have.property('endpoint');
  });

  it("should verify external files were loaded with correct schema detection", async () => {
    const parser = new $RefParser();
    await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-external-schema-refs/schema.yaml"));
    
    // Verify Draft 7 external file
    const draft7Path = path.abs("test/specs/asyncapi/asyncapi-external-schema-refs/external/user-draft7.json");
    const draft7Schema = parser.$refs.get(draft7Path);
    expect(draft7Schema).to.exist;
    expect(draft7Schema).to.have.property('$schema', 'http://json-schema.org/draft-07/schema#');
    
    // Verify Draft 2019-09 external file
    const draft2019Path = path.abs("test/specs/asyncapi/asyncapi-external-schema-refs/external/product-draft2019.json");
    const draft2019Schema = parser.$refs.get(draft2019Path);
    expect(draft2019Schema).to.exist;
    expect(draft2019Schema).to.have.property('$schema', 'https://json-schema.org/draft/2019-09/schema');
    
    // Verify Draft 2020-12 external file
    const draft2020Path = path.abs("test/specs/asyncapi/asyncapi-external-schema-refs/external/order-draft2020.json");
    const draft2020Schema = parser.$refs.get(draft2020Path);
    expect(draft2020Schema).to.exist;
    expect(draft2020Schema).to.have.property('$schema', 'https://json-schema.org/draft/2020-12/schema');
    
    // Verify OpenAPI external file
    const openApiPath = path.abs("test/specs/asyncapi/asyncapi-external-schema-refs/external/api-data-openapi.yaml");
    const openApiSchema = parser.$refs.get(openApiPath);
    expect(openApiSchema).to.exist;
    expect(openApiSchema).to.have.property('openapi');
    expect(openApiSchema.openapi).to.match(/^3\./);
  });

  it("should handle cross-references between external files", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-external-schema-refs/schema.yaml"));
    
    const eventPayload = schema.components.messages.ExternalRefsEvent.payload.schema;
    
    // Check that external file references to other external files are resolved
    const userAddress = eventPayload.properties.user.properties.address;
    expect(userAddress).to.exist;
    expect(userAddress).to.have.property('type', 'object');
    expect(userAddress.properties).to.have.property('street');
    expect(userAddress.properties).to.have.property('city');
    
    // Check that product references to shared definitions work
    const productCategory = eventPayload.properties.product.properties.category;
    expect(productCategory).to.exist;
    expect(productCategory).to.have.property('type', 'object');
    expect(productCategory.properties).to.have.property('name');
    
    // Check order references to external customer schema
    const orderCustomer = eventPayload.properties.order.properties.customer;
    expect(orderCustomer).to.exist;
    expect(orderCustomer).to.have.property('type', 'object');
    expect(orderCustomer.properties).to.have.property('id');
  });

  it("should handle relative path references in external files", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-external-schema-refs/schema.yaml"));
    
    const eventPayload = schema.components.messages.ExternalRefsEvent.payload.schema;
    
    // Check that relative references from external files are resolved
    const sharedTypes = eventPayload.properties.sharedTypes;
    expect(sharedTypes).to.exist;
    expect(sharedTypes).to.have.property('type', 'object');
    expect(sharedTypes.properties).to.have.property('timestamp');
    expect(sharedTypes.properties).to.have.property('version');
  });
});
