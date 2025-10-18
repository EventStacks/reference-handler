import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("OpenAPI Cross-Version Migration", () => {
  it("should handle OpenAPI 2.0 document structure", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/cross-version-migration/swagger-2.0.yaml"));
    
    expect(schema.swagger).to.equal('2.0');
    expect(schema.definitions).to.be.an('object');
    expect(schema).to.not.have.property('components');
  });

  it("should handle OpenAPI 3.0 document structure", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/cross-version-migration/openapi-3.0.yaml"));
    
    expect(schema.openapi).to.equal('3.0.0');
    expect(schema.components).to.be.an('object');
    expect(schema).to.not.have.property('definitions');
  });

  it("should handle OpenAPI 3.1 document structure", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/cross-version-migration/openapi-3.1.yaml"));
    
    expect(schema.openapi).to.equal('3.1.0');
    expect(schema.components).to.be.an('object');
    expect(schema.components).to.have.property('pathItems');
  });

  it("should handle OpenAPI 3.2 document structure", async () => {
    const parser = new $RefParser();
    await parser.resolve(path.abs("test/specs/openapi/cross-version-migration/openapi-3.2.yaml"));
    
    expect(parser.schema.openapi).to.equal('3.2.0');
    expect(parser.schema.$self).to.exist;
    expect(parser.schema.components).to.be.an('object');
  });

  it("should correctly identify reference locations across versions", async () => {
    const parser20 = new $RefParser();
    const schema20 = await parser20.dereference(path.abs("test/specs/openapi/cross-version-migration/swagger-2.0.yaml"));
    
    const parser30 = new $RefParser();
    const schema30 = await parser30.dereference(path.abs("test/specs/openapi/cross-version-migration/openapi-3.0.yaml"));
    
    // Both should have equivalent Pet schema, just in different locations
    expect(schema20.paths['/pets'].get.responses['200'].schema.items.properties.name).to.exist;
    expect(schema30.paths['/pets'].get.responses['200'].content['application/json'].schema.items.properties.name).to.exist;
  });

  it("should handle 2.0 definitions -> 3.x components migration pattern", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/cross-version-migration/swagger-2.0.yaml"));
    
    // In 2.0: #/definitions/Pet
    expect(schema.definitions.Pet).to.be.an('object');
    
    const parser3 = new $RefParser();
    const schema3 = await parser3.dereference(path.abs("test/specs/openapi/cross-version-migration/openapi-3.0.yaml"));
    
    // In 3.0: #/components/schemas/Pet
    expect(schema3.components.schemas.Pet).to.be.an('object');
  });

  it("should handle response structure differences (2.0 vs 3.x)", async () => {
    const parser20 = new $RefParser();
    const schema20 = await parser20.dereference(path.abs("test/specs/openapi/cross-version-migration/swagger-2.0.yaml"));
    
    const parser30 = new $RefParser();
    const schema30 = await parser30.dereference(path.abs("test/specs/openapi/cross-version-migration/openapi-3.0.yaml"));
    
    // 2.0: responses have schema directly
    expect(schema20.paths['/pets'].get.responses['200']).to.have.property('schema');
    
    // 3.0: responses have content with media types
    expect(schema30.paths['/pets'].get.responses['200']).to.have.property('content');
    expect(schema30.paths['/pets'].get.responses['200'].content).to.have.property('application/json');
  });
});

