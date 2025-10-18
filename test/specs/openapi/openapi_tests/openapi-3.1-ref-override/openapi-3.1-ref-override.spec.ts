import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("OpenAPI 3.1 Reference Object Override", () => {
  it("should preserve summary and description in Reference Objects", async () => {
    const parser = new $RefParser();
    await parser.resolve(path.abs("test/specs/openapi/openapi-3.1-ref-override/schema.yaml"));
    
    // Before dereferencing, check that summary/description exist
    const schemaRef = parser.schema.paths['/pets'].get.responses['200'].content['application/json'].schema;
    expect(schemaRef).to.have.property('$ref');
    expect(schemaRef).to.have.property('summary', 'Array of pets');
    expect(schemaRef).to.have.property('description');
  });

  it("should override referenced schema summary/description when specified", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.1-ref-override/schema.yaml"));
    
    // After dereferencing, the overridden summary/description should be present
    const petListSchema = schema.paths['/pets'].get.responses['200'].content['application/json'].schema;
    expect(petListSchema).to.be.an('object');
    
    // The schema should be dereferenced but preserve override fields
    expect(petListSchema.type).to.equal('array');
    expect(petListSchema.summary).to.equal('Array of pets');
    expect(petListSchema.description).to.include('paginated list');
  });

  it("should handle summary/description in nested references", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.1-ref-override/schema.yaml"));
    
    const petSchema = schema.paths['/pets/{id}'].get.responses['200'].content['application/json'].schema;
    expect(petSchema).to.be.an('object');
    expect(petSchema.summary).to.equal('Single pet entity');
    expect(petSchema.description).to.include('detailed information');
  });

  it("should preserve original schema fields when no override", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.1-ref-override/schema.yaml"));
    
    // Category reference without override should use original
    const categorySchema = schema.components.schemas.Pet.properties.category;
    expect(categorySchema).to.be.an('object');
    expect(categorySchema.type).to.equal('object');
    // No override, so no additional summary/description beyond what's in the original
  });

  it("should support summary/description in parameter references", async () => {
    const parser = new $RefParser();
    await parser.resolve(path.abs("test/specs/openapi/openapi-3.1-ref-override/schema.yaml"));
    
    const limitParam = parser.schema.paths['/pets'].get.parameters.find((p: any) => p.$ref || p.name === 'limit');
    expect(limitParam).to.have.property('summary', 'Pagination limit');
  });

  it("should support summary/description in response references", async () => {
    const parser = new $RefParser();
    await parser.resolve(path.abs("test/specs/openapi/openapi-3.1-ref-override/schema.yaml"));
    
    const errorResponse = parser.schema.paths['/pets/{id}'].get.responses['404'];
    expect(errorResponse).to.have.property('$ref');
    expect(errorResponse).to.have.property('description', 'The requested pet was not found');
  });
});

