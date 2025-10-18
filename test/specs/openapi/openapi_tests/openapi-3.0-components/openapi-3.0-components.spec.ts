import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("OpenAPI 3.0 Components", () => {
  it("should resolve references to schemas in components", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.0-components/schema.yaml"));
    
    const petSchema = schema.paths['/pets'].get.responses['200'].content['application/json'].schema;
    expect(petSchema).to.be.an('object');
    expect(petSchema.type).to.equal('array');
    expect(petSchema.items).to.be.an('object');
    expect(petSchema.items.properties).to.have.property('name');
  });

  it("should resolve references to parameters in components", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.0-components/schema.yaml"));
    
    const limitParam = schema.paths['/pets'].get.parameters[0];
    expect(limitParam).to.be.an('object');
    expect(limitParam.name).to.equal('limit');
    expect(limitParam.in).to.equal('query');
    expect(limitParam.schema).to.be.an('object');
    expect(limitParam.schema.type).to.equal('integer');
  });

  it("should resolve references to responses in components", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.0-components/schema.yaml"));
    
    const errorResponse = schema.paths['/pets'].get.responses['500'];
    expect(errorResponse).to.be.an('object');
    expect(errorResponse.description).to.equal('Internal server error');
    expect(errorResponse.content['application/json'].schema).to.be.an('object');
    expect(errorResponse.content['application/json'].schema.properties).to.have.property('code');
  });

  it("should resolve references to examples in components", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.0-components/schema.yaml"));
    
    const example = schema.paths['/pets'].get.responses['200'].content['application/json'].examples.petExample;
    expect(example).to.be.an('object');
    expect(example.value).to.be.an('array');
    expect(example.value[0]).to.have.property('name', 'Fluffy');
  });

  it("should resolve references to requestBodies in components", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.0-components/schema.yaml"));
    
    const requestBody = schema.paths['/pets'].post.requestBody;
    expect(requestBody).to.be.an('object');
    expect(requestBody.required).to.equal(true);
    expect(requestBody.content['application/json'].schema).to.be.an('object');
    expect(requestBody.content['application/json'].schema.properties).to.have.property('name');
  });

  it("should resolve references to headers in components", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.0-components/schema.yaml"));
    
    const header = schema.paths['/pets'].get.responses['200'].headers['X-Rate-Limit'];
    expect(header).to.be.an('object');
    expect(header.description).to.equal('Rate limit header');
    expect(header.schema).to.be.an('object');
    expect(header.schema.type).to.equal('integer');
  });

  it("should not support summary/description in Reference Objects (OpenAPI 3.0 limitation)", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.0-components/schema.yaml"));
    
    // In OpenAPI 3.0, summary and description are not part of Reference Objects
    const petSchema = schema.paths['/pets/{id}'].get.responses['200'].content['application/json'].schema;
    expect(petSchema).to.be.an('object');
    // These fields shouldn't exist because they're not part of OpenAPI 3.0 Reference Object spec
    expect(petSchema).to.not.have.property('summary');
    expect(petSchema).to.not.have.property('description');
  });
});

