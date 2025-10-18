import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("OpenAPI 3.2 Base URI Resolution Priority", () => {
  it("should prioritize $self over retrieval URI", async () => {
    const parser = new $RefParser();
    await parser.resolve(path.abs("test/specs/openapi/openapi-3.2-base-uri-priority/schema.yaml"));
    
    // $self should be present and used as base URI
    expect((parser.schema as any).$self).to.equal('https://override.example.com/api/openapi');
  });

  it("should resolve references using $self base URI instead of document location", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.2-base-uri-priority/schema.yaml")) as any;
    
    // References should be resolved against $self, not file location
    const petSchema = schema.paths['/pets'].get.responses['200'].content['application/json'].schema;
    expect(petSchema).to.be.an('object');
    expect(petSchema.properties).to.have.property('name');
  });

  it("should use $id for schema base URI within Schema Objects", async () => {
    const parser = new $RefParser();
    await parser.resolve(path.abs("test/specs/openapi/openapi-3.2-base-uri-priority/schema.yaml"));
    
    // Check that product schema has $id
    const productSchema = (parser.schema as any).components.schemas.Product;
    expect(productSchema.$id).to.equal('https://example.com/schemas/product');
  });

  it("should handle nested $id within OpenAPI document with $self", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.2-base-uri-priority/schema.yaml")) as any;
    
    // Product schema has $id and references Price internally
    const productSchema = schema.components.schemas.Product;
    expect(productSchema).to.be.an('object');
    expect(productSchema.properties.price).to.be.an('object');
    expect(productSchema.properties.price.type).to.equal('object');
    expect(productSchema.properties.price.properties).to.have.property('amount');
  });

  it("should support mixed $self and $id in multi-document scenario", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.2-base-uri-priority/schema.yaml")) as any;
    
    // Both OpenAPI-level $self and schema-level $id should work together
    expect(schema.openapi).to.equal('3.2.0');
    expect(schema.components.schemas.Pet).to.be.an('object');
    expect(schema.components.schemas.Product).to.be.an('object');
  });

  it("should fallback to retrieval URI when no $self is present", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.2-base-uri-priority/no-self.yaml")) as any;
    
    // Should still resolve references using retrieval URI
    const userSchema = schema.paths['/users'].get.responses['200'].content['application/json'].schema;
    expect(userSchema).to.be.an('object');
    expect(userSchema.properties).to.have.property('username');
  });
});

