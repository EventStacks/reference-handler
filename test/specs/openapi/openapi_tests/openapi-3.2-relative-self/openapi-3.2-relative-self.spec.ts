import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("OpenAPI 3.2 Relative $self", () => {
  it("should handle relative $self URIs", async () => {
    const parser = new $RefParser();
    await parser.resolve(path.abs("test/specs/openapi/openapi-3.2-relative-self/schema.yaml"));
    
    // Relative $self should be resolved against retrieval URI
    expect(parser.schema.$self).to.be.a('string');
    expect(parser.schema.$self).to.equal('/api/v1/openapi');
  });

  it("should resolve references against relative $self", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.2-relative-self/schema.yaml"));
    
    const userSchema = schema.paths['/users'].get.responses['200'].content['application/json'].schema;
    expect(userSchema).to.be.an('object');
    expect(userSchema.type).to.equal('array');
    expect(userSchema.items).to.be.an('object');
    expect(userSchema.items.properties).to.have.property('username');
  });

  it("should support environment-agnostic APIs with relative $self", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.2-relative-self/schema.yaml"));
    
    // The same document should work across different environments
    // because $self is relative (e.g., staging vs production)
    expect(schema.openapi).to.equal('3.2.0');
    expect(schema.paths).to.have.property('/users');
    expect(schema.paths).to.have.property('/products');
  });

  it("should resolve nested references with relative $self base", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.2-relative-self/schema.yaml"));
    
    const productSchema = schema.paths['/products'].get.responses['200'].content['application/json'].schema;
    expect(productSchema).to.be.an('object');
    expect(productSchema.items).to.be.an('object');
    expect(productSchema.items.properties).to.have.property('name');
    
    // Category should also be resolved
    expect(productSchema.items.properties.category).to.be.an('object');
    expect(productSchema.items.properties.category.properties).to.have.property('name');
  });

  it("should handle external schema references with relative $self", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.2-relative-self/schema.yaml"));
    
    const addressSchema = schema.components.schemas.User.properties.address;
    expect(addressSchema).to.be.an('object');
    expect(addressSchema.type).to.equal('object');
    expect(addressSchema.properties).to.have.property('street');
    expect(addressSchema.properties).to.have.property('city');
  });
});

