import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("Draft 04 ID Base URI", () => {
  it("should detect Draft 04 and resolve external references", async () => {
    const fileUri = path.abs("test/specs/jsonschema/draft-04-id-base-uri/schema.yaml")
    const parser = new $RefParser();
    
    // Dereference the schema (this will resolve and replace $ref with actual content)
    const schema = await parser.dereference(fileUri);
    
    // Verify specification detection worked correctly for Draft 04
    expect(parser.specificationInfo).to.exist;
    expect(parser.specificationInfo?.type).to.equal('json-schema');
    expect(parser.specificationInfo?.version).to.equal('draft-04');
    expect(parser.specificationInfo?.features.baseUriStrategy).to.equal('id');
    
    // Check that the external reference was resolved
    const addressProperty = schema.properties?.address;
    expect(addressProperty).to.exist;
    expect(addressProperty).to.have.property('type', 'object');
    expect(addressProperty).to.have.property('properties');
    expect(addressProperty.properties).to.have.property('street');
    expect(addressProperty.properties).to.have.property('city');
    expect(addressProperty.properties).to.have.property('zipCode');
    
    // Verify the external file was loaded
    const addressJsonPath = path.abs("test/specs/jsonschema/draft-04-id-base-uri/address.json");
    const externalSchema = parser.$refs.get(addressJsonPath);
    expect(externalSchema).to.exist;
    expect(externalSchema).to.have.property('title', 'Address Schema');
  });
});
