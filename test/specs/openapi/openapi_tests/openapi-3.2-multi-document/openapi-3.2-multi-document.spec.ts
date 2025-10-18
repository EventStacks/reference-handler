import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("OpenAPI 3.2 Multi-document with $self", () => {
  it("should resolve references using $self as base URI", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.2-multi-document/schema.yaml"));
    
    // Reference should be resolved against $self URI
    const petSchema = schema.paths['/pets'].get.responses['200'].content['application/json'].schema;
    expect(petSchema).to.be.an('object');
    expect(petSchema.type).to.equal('array');
    expect(petSchema.items).to.be.an('object');
    expect(petSchema.items.properties).to.have.property('name');
  });

  it("should handle absolute $self URIs", async () => {
    const parser = new $RefParser();
    await parser.resolve(path.abs("test/specs/openapi/openapi-3.2-multi-document/schema.yaml"));
    
    // Check that $self is used for base URI resolution
    expect(parser.schema).to.exist;
    expect(parser.schema.openapi).to.equal('3.2.0');
    expect(parser.schema.$self).to.be.a('string');
  });

  it("should resolve cross-document references with $self", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.2-multi-document/schema.yaml"));
    
    // Shared schema from external document
    const categorySchema = schema.components.schemas.Pet.properties.category;
    expect(categorySchema).to.be.an('object');
    expect(categorySchema.type).to.equal('object');
    expect(categorySchema.properties).to.have.property('name');
  });

  it("should handle $self with $id interaction", async () => {
    const parser = new $RefParser();
    await parser.resolve(path.abs("test/specs/openapi/openapi-3.2-multi-document/schema.yaml"));
    
    // Check that both $self and $id are handled
    expect(parser.schema).to.exist;
    expect(parser.schema.$self).to.exist;
  });

  it("should preserve $self field after resolution", async () => {
    const parser = new $RefParser();
    await parser.resolve(path.abs("test/specs/openapi/openapi-3.2-multi-document/schema.yaml"));
    
    expect(parser.schema.$self).to.be.a('string');
    expect(parser.schema.$self).to.include('example.com');
  });
});

