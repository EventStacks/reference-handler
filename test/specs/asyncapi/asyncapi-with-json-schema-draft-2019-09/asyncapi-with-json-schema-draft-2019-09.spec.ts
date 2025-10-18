import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("AsyncAPI with JSON Schema Draft 2019-09", () => {
  it("should handle AsyncAPI document referencing JSON Schema Draft 2019-09", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-with-json-schema-draft-2019-09/schema.yaml"));
    
    // Verify AsyncAPI specification detection
    expect(parser.specificationInfo).to.exist;
    expect(parser.specificationInfo?.type).to.equal('asyncapi');
    expect(parser.specificationInfo?.version).to.equal('3.0.0');
    
    // Check that the JSON Schema Draft 2019-09 reference was resolved
    const messagePayload = schema.components.messages.ProductUpdated.payload.schema;
    expect(messagePayload).to.exist;
    expect(messagePayload).to.have.property('type', 'object');
    expect(messagePayload).to.have.property('properties');
    
    // Verify Draft 2019-09 specific features are preserved
    expect(messagePayload.properties.price).to.have.property('type', 'number');
    expect(messagePayload.properties.price).to.have.property('minimum', 0);
    expect(messagePayload.properties.categories).to.have.property('type', 'array');
    
    // Check unevaluatedProperties (Draft 2019-09 feature)
    expect(messagePayload).to.have.property('unevaluatedProperties', false);
    
    // Check dependentSchemas (Draft 2019-09 feature)
    expect(messagePayload).to.have.property('dependentSchemas');
    expect(messagePayload.dependentSchemas).to.have.property('discountPrice');
  });

  it("should handle external JSON Schema Draft 2019-09 references", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-with-json-schema-draft-2019-09/schema.yaml"));
    
    // Check external reference resolution
    const metadataSchema = schema.components.messages.ProductUpdated.payload.schema.properties.metadata;
    expect(metadataSchema).to.exist;
    expect(metadataSchema).to.have.property('type', 'object');
    expect(metadataSchema.properties).to.have.property('createdBy');
    expect(metadataSchema.properties).to.have.property('updatedBy');
    
    // Verify the external file was loaded and detected as Draft 2019-09
    const metadataJsonPath = path.abs("test/specs/asyncapi/asyncapi-with-json-schema-draft-2019-09/metadata-draft2019.json");
    const externalSchema = parser.$refs.get(metadataJsonPath);
    expect(externalSchema).to.exist;
    expect(externalSchema).to.have.property('$schema', 'https://json-schema.org/draft/2019-09/schema');
  });

  it("should handle $anchor references in Draft 2019-09", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-with-json-schema-draft-2019-09/schema.yaml"));
    
    // Check that $anchor-based references are resolved
    const auditSchema = schema.components.messages.ProductUpdated.payload.schema.properties.audit;
    expect(auditSchema).to.exist;
    expect(auditSchema).to.have.property('type', 'object');
    expect(auditSchema.properties).to.have.property('timestamp');
    expect(auditSchema.properties).to.have.property('userId');
  });
});
