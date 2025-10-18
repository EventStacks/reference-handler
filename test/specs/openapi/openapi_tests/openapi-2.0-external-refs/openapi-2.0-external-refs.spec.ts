import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("OpenAPI 2.0 External References", () => {
  it("should resolve external references to definitions files", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-2.0-external-refs/schema.yaml"));
    
    expect(schema.paths['/pets'].get.responses['200'].schema).to.be.an('object');
    expect(schema.paths['/pets'].get.responses['200'].schema.type).to.equal('array');
    expect(schema.paths['/pets'].get.responses['200'].schema.items).to.be.an('object');
    expect(schema.paths['/pets'].get.responses['200'].schema.items.type).to.equal('object');
    expect(schema.paths['/pets'].get.responses['200'].schema.items.properties).to.have.property('name');
    
    // Check that Category was also dereferenced
    expect(schema.paths['/pets'].get.responses['200'].schema.items.properties.category).to.be.an('object');
    expect(schema.paths['/pets'].get.responses['200'].schema.items.properties.category.type).to.equal('object');
  });

  it("should preserve OpenAPI 2.0 structure after dereferencing", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-2.0-external-refs/schema.yaml"));
    
    expect(schema.swagger).to.equal('2.0');
    expect(schema.definitions).to.be.an('object');
    expect(schema).to.have.property('paths');
    expect(schema).to.have.property('info');
  });

  it("should handle parameters references in OpenAPI 2.0", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-2.0-external-refs/schema.yaml"));
    
    const petIdParam = schema.paths['/pets/{id}'].get.parameters[0];
    expect(petIdParam).to.be.an('object');
    expect(petIdParam.name).to.equal('id');
    expect(petIdParam.in).to.equal('path');
    expect(petIdParam.type).to.equal('integer');
  });

  it("should handle responses references in OpenAPI 2.0", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-2.0-external-refs/schema.yaml"));
    
    const errorResponse = schema.paths['/pets/{id}'].get.responses['404'];
    expect(errorResponse).to.be.an('object');
    expect(errorResponse.description).to.equal('Not found');
    expect(errorResponse.schema).to.be.an('object');
    expect(errorResponse.schema.properties).to.have.property('message');
  });
});

