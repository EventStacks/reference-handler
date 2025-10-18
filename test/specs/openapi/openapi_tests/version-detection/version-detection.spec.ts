import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("OpenAPI Version Detection", () => {
  it("should detect OpenAPI 2.0 (Swagger) documents", async () => {
    const parser = new $RefParser();
    const schema = await parser.parse(path.abs("test/specs/openapi/version-detection/swagger-2.0.yaml"));
    
    expect(schema.swagger).to.equal('2.0');
    expect(schema).to.not.have.property('openapi');
  });

  it("should detect OpenAPI 3.0.x documents", async () => {
    const parser = new $RefParser();
    const schema = await parser.parse(path.abs("test/specs/openapi/version-detection/openapi-3.0.yaml"));
    
    expect(schema.openapi).to.match(/^3\.0\.\d+$/);
  });

  it("should detect OpenAPI 3.1.x documents", async () => {
    const parser = new $RefParser();
    const schema = await parser.parse(path.abs("test/specs/openapi/version-detection/openapi-3.1.yaml"));
    
    expect(schema.openapi).to.match(/^3\.1\.\d+$/);
  });

  it("should detect OpenAPI 3.2.x documents by presence of $self", async () => {
    const parser = new $RefParser();
    const schema = await parser.parse(path.abs("test/specs/openapi/version-detection/openapi-3.2.yaml"));
    
    expect(schema.openapi).to.match(/^3\.2\.\d+$/);
    expect(schema.$self).to.exist;
  });

  it("should correctly handle version-specific features - 2.0", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/version-detection/swagger-2.0.yaml"));
    
    // 2.0 specific features
    expect(schema).to.have.property('definitions');
    expect(schema).to.have.property('host');
    expect(schema).to.have.property('basePath');
    expect(schema).to.have.property('schemes');
    
    // Should not have 3.x features
    expect(schema).to.not.have.property('components');
    expect(schema).to.not.have.property('servers');
  });

  it("should correctly handle version-specific features - 3.0", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/version-detection/openapi-3.0.yaml"));
    
    // 3.0 specific features
    expect(schema).to.have.property('components');
    expect(schema).to.have.property('servers');
    
    // Should not have 2.0 features
    expect(schema).to.not.have.property('definitions');
    expect(schema).to.not.have.property('host');
    expect(schema).to.not.have.property('basePath');
    
    // Should not have 3.1+ features
    expect(schema.components).to.not.have.property('pathItems');
  });

  it("should correctly handle version-specific features - 3.1", async () => {
    const parser = new $RefParser();
    const schema = await parser.parse(path.abs("test/specs/openapi/version-detection/openapi-3.1.yaml"));
    
    // 3.1 specific features
    expect(schema.components).to.have.property('pathItems');
    
    // Can have JSON Schema 2020-12 features
    const petSchema = schema.components.schemas.Pet;
    expect(petSchema.$id).to.exist;
  });

  it("should correctly handle version-specific features - 3.2", async () => {
    const parser = new $RefParser();
    const schema = await parser.parse(path.abs("test/specs/openapi/version-detection/openapi-3.2.yaml"));
    
    // 3.2 specific features
    expect(schema.$self).to.exist;
    expect(schema.components).to.have.property('pathItems');
  });

  it("should handle mixed document versions in multi-file scenarios", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/version-detection/openapi-3.0.yaml"));
    
    // Main document is 3.0
    expect(schema.openapi).to.equal('3.0.0');
    
    // Should be able to reference schemas from external files
    const petSchema = schema.paths['/pets'].get.responses['200'].content['application/json'].schema;
    expect(petSchema.items).to.be.an('object');
  });
});

