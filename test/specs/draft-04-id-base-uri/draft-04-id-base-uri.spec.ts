import { describe, it } from "vitest";
import $RefParser from "../../../lib/index.js";
import path from "../../utils/path.js";
import { expect } from "vitest";

describe("Draft 04 ID Base URI", () => {
  it("should use 'id' field for base URI in Draft 04", async () => {
    const parser = new $RefParser();
    const schema = await parser.resolve(path.abs("test/specs/draft-04-id-base-uri/schema.yaml"));
    
    // This test should fail until we implement specification-specific base URI resolution
    const resolvedRef = parser.$refs.get("draft-04-id-base-uri/schema.yaml#/properties/address");
    expect(resolvedRef).to.deep.equal({
      $ref: "http://example.com/schemas/address.json#/Address"
    });
    
    // Should resolve using the 'id' field as base URI
    const addressSchema = parser.$refs.get("http://example.com/schemas/address.json#/Address");
    expect(addressSchema).to.have.property('type', 'object');
    expect(addressSchema).to.have.property('properties');
  });
});
