import { describe, it } from "vitest";
import $RefParser from "../../../lib/index.js";
import path from "../../utils/path.js";
import { expect } from "vitest";

describe("OpenAPI 3.2 Self Field", () => {
  it("should support $self field for base URI in OpenAPI 3.2", async () => {
    const parser = new $RefParser();
    const schema = await parser.resolve(path.abs("test/specs/openapi-3.2-self-field/schema.yaml"));
    
    // This test should fail until we implement OpenAPI 3.2 $self field support
    // Should use $self field for base URI resolution
    const petSchema = parser.$refs.get("openapi-3.2-self-field/schema.yaml#/components/schemas/Pet");
    expect(petSchema).to.have.property('$self', 'https://example.com/schemas/pet');
    expect(petSchema).to.have.property('type', 'object');
  });
});
