import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("AsyncAPI Avro Schema", () => {
  it("should handle Avro schema format in AsyncAPI", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-avro-schema/schema.yaml"));
    
    // Verify AsyncAPI specification detection
    expect(parser.specificationInfo).to.exist;
    expect(parser.specificationInfo?.type).to.equal('asyncapi');
    expect(parser.specificationInfo?.version).to.equal('3.0.0');
    
    // Check Avro schema message
    const avroMessage = schema.components.messages.AvroMessage.payload.schema;
    expect(avroMessage).to.exist;
    expect(avroMessage).to.have.property('type', 'record');
    expect(avroMessage).to.have.property('name', 'UserEvent');
    expect(avroMessage).to.have.property('fields');
    expect(avroMessage.fields).to.be.an('array');
    expect(avroMessage.fields).to.have.length.greaterThan(0);
    
    // Check Avro field structure
    const userIdField = avroMessage.fields.find((field: any) => field.name === 'userId');
    expect(userIdField).to.exist;
    expect(userIdField).to.have.property('type', 'string');
    
    const timestampField = avroMessage.fields.find((field: any) => field.name === 'timestamp');
    expect(timestampField).to.exist;
    expect(timestampField).to.have.property('type', 'long');
  });

  it("should preserve Avro schemaFormat information", async () => {
    const parser = new $RefParser();
    const schema = await parser.parse(path.abs("test/specs/asyncapi/asyncapi-avro-schema/schema.yaml"));
    
    // Check that Avro schemaFormat is preserved
    expect(schema.components.messages.AvroMessage.payload).to.have.property('schemaFormat', 'application/vnd.apache.avro+json;version=1.9.0');
  });

  it("should handle external Avro schema references", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-avro-schema/schema.yaml"));
    
    // Check external Avro reference
    const externalAvroMessage = schema.components.messages.ExternalAvroMessage.payload.schema;
    expect(externalAvroMessage).to.exist;
    expect(externalAvroMessage).to.have.property('type', 'record');
    expect(externalAvroMessage).to.have.property('name', 'ProductEvent');
    
    // Verify external file was loaded
    const externalPath = path.abs("test/specs/asyncapi/asyncapi-avro-schema/external-avro.json");
    const externalSchema = parser.$refs.get(externalPath);
    expect(externalSchema).to.exist;
    expect(externalSchema).to.have.property('type', 'record');
    expect(externalSchema).to.have.property('name', 'ProductEvent');
  });

  it("should handle mixed Avro and JSON Schema in same document", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/asyncapi/asyncapi-avro-schema/schema.yaml"));
    
    // Check Avro message
    const avroMessage = schema.components.messages.AvroMessage.payload.schema;
    expect(avroMessage).to.have.property('type', 'record');
    
    // Check JSON Schema message in same document
    const jsonMessage = schema.components.messages.JsonSchemaMessage.payload.schema;
    expect(jsonMessage).to.have.property('type', 'object');
    expect(jsonMessage.properties).to.have.property('id');
    expect(jsonMessage.properties.id).to.have.property('type', 'string');
    
    // Both should be properly processed
    expect(avroMessage).to.exist;
    expect(jsonMessage).to.exist;
  });
});
