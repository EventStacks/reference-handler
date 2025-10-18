import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("AsyncAPI Multi Format Schema", () => {
  it("should handle different schemaFormat values correctly", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-multi-format-schema/schema.yaml"));
    
    // Verify AsyncAPI specification detection
    expect(parser.specificationInfo).to.exist;
    expect(parser.specificationInfo?.type).to.equal('asyncapi');
    expect(parser.specificationInfo?.version).to.equal('3.0.0');
    
    // Check Draft 7 schema with explicit schemaFormat
    const draft7Message = schema.components.messages.Draft7Message.payload.schema;
    expect(draft7Message).to.exist;
    expect(draft7Message).to.have.property('type', 'object');
    expect(draft7Message.properties.email).to.have.property('format', 'email');
    
    // Check Draft 2019-09 schema with explicit schemaFormat
    const draft2019Message = schema.components.messages.Draft2019Message.payload.schema;
    expect(draft2019Message).to.exist;
    expect(draft2019Message).to.have.property('type', 'object');
    expect(draft2019Message).to.have.property('unevaluatedProperties', false);
    
    // Check Draft 2020-12 schema with explicit schemaFormat
    const draft2020Message = schema.components.messages.Draft2020Message.payload.schema;
    expect(draft2020Message).to.exist;
    expect(draft2020Message).to.have.property('type', 'object');
    expect(draft2020Message.properties.coordinates).to.have.property('prefixItems');
    
    // Check default AsyncAPI schema (no schemaFormat specified)
    const defaultMessage = schema.components.messages.DefaultMessage.payload.schema;
    expect(defaultMessage).to.exist;
    expect(defaultMessage).to.have.property('type', 'object');
    expect(defaultMessage.properties.id).to.have.property('type', 'string');
  });

  it("should handle external references with different schema formats", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-multi-format-schema/schema.yaml"));
    
    // Check external Draft 7 reference
    const externalDraft7 = schema.components.messages.ExternalDraft7Message.payload.schema;
    expect(externalDraft7).to.exist;
    expect(externalDraft7).to.have.property('type', 'object');
    expect(externalDraft7.properties.address).to.have.property('type', 'object');
    
    // Verify external file was loaded
    const externalPath = path.abs("test/specs/asyncapi/asyncapi-multi-format-schema/external-draft7.json");
    const externalSchema = parser.$refs.get(externalPath);
    expect(externalSchema).to.exist;
    expect(externalSchema).to.have.property('$schema', 'http://json-schema.org/draft-07/schema#');
  });

  it("should preserve schemaFormat information during processing", async () => {
    const parser = new $RefParser();
    const schema = await parser.parse(path.abs("test/specs/asyncapi/asyncapi-multi-format-schema/schema.yaml"));
    
    // Check that schemaFormat is preserved in parsed schema
    expect(schema.components.messages.Draft7Message.payload).to.have.property('schemaFormat', 'application/schema+json;version=draft-07');
    expect(schema.components.messages.Draft2019Message.payload).to.have.property('schemaFormat', 'application/schema+json;version=draft-2019-09');
    expect(schema.components.messages.Draft2020Message.payload).to.have.property('schemaFormat', 'application/schema+json;version=draft-2020-12');
    
    // Default should be AsyncAPI schema format
    expect(schema.components.messages.DefaultMessage.payload.schemaFormat).to.be.oneOf([
      'application/vnd.aai.asyncapi+json;version=3.0.0',
      undefined // May be undefined if default
    ]);
  });
});
