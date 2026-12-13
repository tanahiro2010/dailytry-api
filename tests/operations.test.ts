import { describe, expect, test } from "bun:test";
import { buildClientSchema, parse, validate, type IntrospectionQuery } from "graphql";
import * as ops from "../src/api/operations.ts";

const introspection = (await Bun.file(new URL("../schema/schema.json", import.meta.url)).json()) as IntrospectionQuery;
const schema = buildClientSchema(introspection);

// operations.ts only exports GraphQL documents at runtime; everything else is a type.
const documents: Array<[string, string]> = Object.entries(ops);

describe("operations", () => {
  test("exports at least one document", () => {
    expect(documents.length).toBeGreaterThan(0);
  });

  test.each(documents)("%s is valid against the schema", (_name, document) => {
    const errors = validate(schema, parse(document));
    expect(errors.map((error) => error.message)).toEqual([]);
  });
});
