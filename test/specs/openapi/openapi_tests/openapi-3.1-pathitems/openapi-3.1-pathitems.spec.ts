import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("OpenAPI 3.1 PathItems in Components", () => {
  it("should resolve PathItem references from components", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.1-pathitems/schema.yaml"));
    
    const userPath = schema.paths['/users/{id}'];
    expect(userPath).to.be.an('object');
    expect(userPath.get).to.be.an('object');
    expect(userPath.put).to.be.an('object');
    expect(userPath.delete).to.be.an('object');
  });

  it("should resolve nested references within PathItem", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.1-pathitems/schema.yaml"));
    
    const userGet = schema.paths['/users/{id}'].get;
    const responseSchema = userGet.responses['200'].content['application/json'].schema;
    
    expect(responseSchema).to.be.an('object');
    expect(responseSchema.type).to.equal('object');
    expect(responseSchema.properties).to.have.property('id');
    expect(responseSchema.properties).to.have.property('username');
  });

  it("should handle parameters in reusable PathItems", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.1-pathitems/schema.yaml"));
    
    const userPath = schema.paths['/users/{id}'];
    expect(userPath.parameters).to.be.an('array');
    expect(userPath.parameters).to.have.lengthOf(1);
    expect(userPath.parameters[0].name).to.equal('id');
    expect(userPath.parameters[0].in).to.equal('path');
  });

  it("should support multiple PathItem references", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.1-pathitems/schema.yaml"));
    
    expect(schema.paths['/users/{id}']).to.exist;
    expect(schema.paths['/products/{id}']).to.exist;
    
    // Both should have similar structure but different schemas
    const userSchema = schema.paths['/users/{id}'].get.responses['200'].content['application/json'].schema;
    const productSchema = schema.paths['/products/{id}'].get.responses['200'].content['application/json'].schema;
    
    expect(userSchema.properties).to.have.property('username');
    expect(productSchema.properties).to.have.property('productName');
  });

  it("should support external PathItem references", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.1-pathitems/schema.yaml"));
    
    const healthPath = schema.paths['/health'];
    expect(healthPath).to.be.an('object');
    expect(healthPath.get).to.be.an('object');
    expect(healthPath.get.responses['200']).to.exist;
  });
});

