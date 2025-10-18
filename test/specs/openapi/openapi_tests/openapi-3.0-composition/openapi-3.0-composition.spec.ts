import { describe, it } from "vitest";
import $RefParser from "../../../../lib/index.js";
import path from "../../../utils/path.js";
import { expect } from "vitest";

describe("OpenAPI 3.0 Schema Composition", () => {
  it("should resolve allOf composition with references", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.0-composition/schema.yaml"));
    
    const employee = schema.paths['/employee'].get.responses['200'].content['application/json'].schema;
    expect(employee).to.be.an('object');
    expect(employee.allOf).to.be.an('array');
    expect(employee.allOf).to.have.lengthOf(2);
    
    // First element should be the Person schema
    expect(employee.allOf[0].properties).to.have.property('name');
    expect(employee.allOf[0].properties).to.have.property('age');
    
    // Second element should have employee-specific properties
    expect(employee.allOf[1].properties).to.have.property('employeeId');
    expect(employee.allOf[1].properties).to.have.property('department');
  });

  it("should resolve oneOf composition with references", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.0-composition/schema.yaml"));
    
    const payment = schema.paths['/payment'].post.requestBody.content['application/json'].schema;
    expect(payment).to.be.an('object');
    expect(payment.oneOf).to.be.an('array');
    expect(payment.oneOf).to.have.lengthOf(2);
    
    // Should have CreditCard and PayPal schemas
    expect(payment.oneOf[0].properties).to.have.property('cardNumber');
    expect(payment.oneOf[1].properties).to.have.property('email');
  });

  it("should resolve anyOf composition with references", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.0-composition/schema.yaml"));
    
    const contact = schema.paths['/contact'].get.responses['200'].content['application/json'].schema;
    expect(contact).to.be.an('object');
    expect(contact.anyOf).to.be.an('array');
    expect(contact.anyOf).to.have.lengthOf(2);
    
    // Should have Email and Phone schemas
    expect(contact.anyOf[0].properties).to.have.property('email');
    expect(contact.anyOf[1].properties).to.have.property('phoneNumber');
  });

  it("should handle nested composition with external references", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.0-composition/schema.yaml"));
    
    const manager = schema.paths['/manager'].get.responses['200'].content['application/json'].schema;
    expect(manager).to.be.an('object');
    expect(manager.allOf).to.be.an('array');
    
    // Manager extends Employee (which extends Person)
    const employeeRef = manager.allOf[0];
    expect(employeeRef.allOf).to.be.an('array');
    expect(employeeRef.allOf[0].properties).to.have.property('name');
  });

  it("should resolve discriminator with references", async () => {
    const parser = new $RefParser();
    const schema = await parser.dereference(path.abs("test/specs/openapi/openapi-3.0-composition/schema.yaml"));
    
    const animal = schema.paths['/animal'].get.responses['200'].content['application/json'].schema;
    expect(animal).to.be.an('object');
    expect(animal.discriminator).to.be.an('object');
    expect(animal.discriminator.propertyName).to.equal('animalType');
    expect(animal.oneOf).to.be.an('array');
    expect(animal.oneOf).to.have.lengthOf(2);
  });
});

