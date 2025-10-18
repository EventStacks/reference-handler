import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("OpenAPI 3.1 JSON Schema 2020-12 Features", () => {
  it("should resolve $id in Schema Objects", async () => {
    const parser = new $RefParser();
    await parser.resolve(path.abs("test/specs/openapi/openapi-3.1-schema-features/schema.yaml"));
    
    // $id should be preserved in resolved schema
    const refs = parser.$refs.values();
    const userSchema = Object.values(refs).find((ref: any) => ref?.$id === 'https://example.com/schemas/user');
    expect(userSchema).to.exist;
    expect(userSchema.type).to.equal('object');
  });

  it("should resolve $anchor-based references", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.1-schema-features/schema.yaml"));
    
    const product = schema.paths['/product'].get.responses['200'].content['application/json'].schema;
    expect(product).to.be.an('object');
    expect(product.properties).to.have.property('price');
    expect(product.properties.price).to.be.an('object');
    expect(product.properties.price.type).to.equal('number');
  });

  it("should support if/then/else conditional schemas", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.1-schema-features/schema.yaml"));
    
    const billing = schema.paths['/billing'].post.requestBody.content['application/json'].schema;
    expect(billing).to.be.an('object');
    expect(billing.if).to.be.an('object');
    expect(billing.then).to.be.an('object');
    expect(billing.else).to.be.an('object');
  });

  it("should support prefixItems for tuple validation", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.1-schema-features/schema.yaml"));
    
    const coordinate = schema.paths['/coordinate'].get.responses['200'].content['application/json'].schema;
    expect(coordinate).to.be.an('object');
    expect(coordinate.prefixItems).to.be.an('array');
    expect(coordinate.prefixItems).to.have.lengthOf(2);
    expect(coordinate.prefixItems[0].type).to.equal('number');
    expect(coordinate.prefixItems[1].type).to.equal('number');
  });

  it("should support dependentSchemas", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.1-schema-features/schema.yaml"));
    
    const creditCard = schema.paths['/creditcard'].post.requestBody.content['application/json'].schema;
    expect(creditCard).to.be.an('object');
    expect(creditCard.dependentSchemas).to.be.an('object');
    expect(creditCard.dependentSchemas.cardNumber).to.be.an('object');
  });

  it("should support patternProperties with references", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.1-schema-features/schema.yaml"));
    
    const dynamicObject = schema.paths['/dynamic'].get.responses['200'].content['application/json'].schema;
    expect(dynamicObject).to.be.an('object');
    expect(dynamicObject.patternProperties).to.be.an('object');
    expect(dynamicObject.patternProperties['^S_']).to.be.an('object');
    expect(dynamicObject.patternProperties['^I_']).to.be.an('object');
  });

  it("should support unevaluatedProperties", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.1-schema-features/schema.yaml"));
    
    const strict = schema.paths['/strict'].post.requestBody.content['application/json'].schema;
    expect(strict).to.be.an('object');
    expect(strict.allOf).to.be.an('array');
    expect(strict.unevaluatedProperties).to.equal(false);
  });
});

