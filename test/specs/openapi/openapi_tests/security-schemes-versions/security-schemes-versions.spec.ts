import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("OpenAPI Security Schemes Across Versions", () => {
  it("should handle securityDefinitions in OpenAPI 2.0", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/security-schemes-versions/swagger-2.0.yaml"));
    
    expect(schema.securityDefinitions).to.be.an('object');
    expect(schema.securityDefinitions.api_key).to.exist;
    expect(schema.securityDefinitions.api_key.type).to.equal('apiKey');
  });

  it("should handle securitySchemes in OpenAPI 3.0+", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/security-schemes-versions/openapi-3.0.yaml"));
    
    expect(schema.components.securitySchemes).to.be.an('object');
    expect(schema.components.securitySchemes.bearerAuth).to.exist;
    expect(schema.components.securitySchemes.bearerAuth.type).to.equal('http');
  });

  it("should resolve security scheme references in 2.0", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/security-schemes-versions/swagger-2.0.yaml"));
    
    const pathSecurity = schema.paths['/protected'].get.security;
    expect(pathSecurity).to.be.an('array');
    expect(pathSecurity[0]).to.have.property('api_key');
  });

  it("should resolve security scheme references in 3.0+", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/security-schemes-versions/openapi-3.0.yaml"));
    
    const pathSecurity = schema.paths['/protected'].get.security;
    expect(pathSecurity).to.be.an('array');
    expect(pathSecurity[0]).to.have.property('bearerAuth');
  });

  it("should handle different security scheme types across versions", async () => {
    const parser20 = new $RefParser();
    const schema20 = await parser20.dereference(path.abs("test/specs/openapi/security-schemes-versions/swagger-2.0.yaml"));
    
    const parser30 = new $RefParser();
    const schema30 = await parser30.dereference(path.abs("test/specs/openapi/security-schemes-versions/openapi-3.0.yaml"));
    
    // 2.0 uses 'basic' type
    expect(schema20.securityDefinitions.basic_auth.type).to.equal('basic');
    
    // 3.0 uses 'http' type with scheme
    expect(schema30.components.securitySchemes.basicAuth.type).to.equal('http');
    expect(schema30.components.securitySchemes.basicAuth.scheme).to.equal('basic');
  });

  it("should handle OAuth2 security across versions", async () => {
    const parser20 = new $RefParser();
    const schema20 = await parser20.dereference(path.abs("test/specs/openapi/security-schemes-versions/swagger-2.0.yaml"));
    
    const parser30 = new $RefParser();
    const schema30 = await parser30.dereference(path.abs("test/specs/openapi/security-schemes-versions/openapi-3.0.yaml"));
    
    // 2.0 OAuth2
    expect(schema20.securityDefinitions.oauth2.type).to.equal('oauth2');
    expect(schema20.securityDefinitions.oauth2.flow).to.equal('implicit');
    
    // 3.0 OAuth2
    expect(schema30.components.securitySchemes.oauth2.type).to.equal('oauth2');
    expect(schema30.components.securitySchemes.oauth2.flows).to.exist;
    expect(schema30.components.securitySchemes.oauth2.flows.implicit).to.exist;
  });
});

