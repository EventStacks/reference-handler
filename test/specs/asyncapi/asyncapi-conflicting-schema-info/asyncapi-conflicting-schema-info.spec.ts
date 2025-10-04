import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("AsyncAPI Conflicting Schema Information", () => {
  it("should prioritize $schema property over schemaFormat when they conflict", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-conflicting-schema-info/schema.yaml"));
    
    // Verify AsyncAPI specification detection
    expect(parser.specificationInfo).to.exist;
    expect(parser.specificationInfo?.type).to.equal('asyncapi');
    expect(parser.specificationInfo?.version).to.equal('3.0.0');
    
    // Test case 1: schemaFormat says Draft 7, but $schema says Draft 2019-09
    // The $schema property should take precedence
    const conflictMessage1 = schema.components.messages.ConflictMessage1.payload.schema;
    expect(conflictMessage1).to.exist;
    expect(conflictMessage1).to.have.property('type', 'object');
    
    // Should have Draft 2019-09 features (from $schema) not Draft 7
    expect(conflictMessage1).to.have.property('unevaluatedProperties', false);
    expect(conflictMessage1).to.have.property('dependentSchemas');
    
    // Test case 2: schemaFormat says Draft 2020-12, but $schema says Draft 7
    // The $schema property should take precedence
    const conflictMessage2 = schema.components.messages.ConflictMessage2.payload.schema;
    expect(conflictMessage2).to.exist;
    expect(conflictMessage2).to.have.property('type', 'object');
    
    // Should have Draft 7 features (from $schema) not Draft 2020-12
    expect(conflictMessage2).to.have.property('if');
    expect(conflictMessage2).to.have.property('then');
    expect(conflictMessage2).to.have.property('else');
    // Should NOT have Draft 2020-12 prefixItems since $schema says Draft 7
    expect(conflictMessage2.properties.coordinates).to.not.have.property('prefixItems');
    
    // Test case 3: schemaFormat says Draft 2019-09, but $schema says Draft 2020-12
    const conflictMessage3 = schema.components.messages.ConflictMessage3.payload.schema;
    expect(conflictMessage3).to.exist;
    expect(conflictMessage3).to.have.property('type', 'object');
    
    // Should have Draft 2020-12 features (from $schema)
    expect(conflictMessage3.properties.coordinates).to.have.property('prefixItems');
    expect(conflictMessage3.properties.coordinates.prefixItems).to.be.an('array');
  });

  it("should handle external references with conflicting schema information", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-conflicting-schema-info/schema.yaml"));
    
    // External file has $schema property that conflicts with schemaFormat
    const externalConflict = schema.components.messages.ExternalConflictMessage.payload.schema;
    expect(externalConflict).to.exist;
    expect(externalConflict).to.have.property('type', 'object');
    
    // The external file's $schema should take precedence
    expect(externalConflict).to.have.property('unevaluatedProperties', false);
    
    // Verify the external file was loaded and its $schema was respected
    const externalPath = path.abs("test/specs/asyncapi/asyncapi-conflicting-schema-info/external-conflict.json");
    const externalSchema = parser.$refs.get(externalPath);
    expect(externalSchema).to.exist;
    expect(externalSchema).to.have.property('$schema', 'https://json-schema.org/draft/2019-09/schema');
  });

  it("should use schemaFormat when no $schema property is present", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-conflicting-schema-info/schema.yaml"));
    
    // This message has schemaFormat but no $schema property
    const noSchemaProperty = schema.components.messages.NoSchemaPropertyMessage.payload.schema;
    expect(noSchemaProperty).to.exist;
    expect(noSchemaProperty).to.have.property('type', 'object');
    
    // Should follow the schemaFormat (Draft 7) behavior
    expect(noSchemaProperty).to.have.property('if');
    expect(noSchemaProperty).to.have.property('then');
    expect(noSchemaProperty).to.have.property('else');
  });

  it("should handle mixed scenarios in the same document", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-conflicting-schema-info/schema.yaml"));
    
    // Verify that different messages can have different resolution strategies
    const messages = schema.components.messages;
    
    // ConflictMessage1: $schema wins over schemaFormat
    expect(messages.ConflictMessage1.payload.schema).to.have.property('unevaluatedProperties', false);
    
    // ConflictMessage2: $schema wins over schemaFormat  
    expect(messages.ConflictMessage2.payload.schema).to.have.property('if');
    
    // NoSchemaPropertyMessage: schemaFormat is used
    expect(messages.NoSchemaPropertyMessage.payload.schema).to.have.property('if');
    
    // All should be properly dereferenced
    expect(messages.ConflictMessage1.payload.schema.properties.id).to.have.property('type', 'string');
    expect(messages.ConflictMessage2.payload.schema.properties.id).to.have.property('type', 'string');
    expect(messages.NoSchemaPropertyMessage.payload.schema.properties.id).to.have.property('type', 'string');
  });
});
