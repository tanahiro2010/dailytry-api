import { describe, expect, test } from "bun:test";
import { Glob } from "bun";
import { buildClientSchema, parse, validate, type IntrospectionQuery } from "graphql";

const root = new URL("..", import.meta.url).pathname;
const introspection = (await Bun.file(`${root}schema/schema.json`).json()) as IntrospectionQuery;
const schema = buildClientSchema(introspection);

const documents: Array<[string, string]> = [];
for (const file of new Glob("src/api/documents/*.ts").scanSync(root)) {
  const module = await import(`${root}${file}`);
  for (const [name, value] of Object.entries(module)) {
    if (typeof value === "string" && /^\s*(query|mutation)\b/.test(value)) {
      documents.push([`${file} ${name}`, value]);
    }
  }
}

describe("documents", () => {
  test("finds documents", () => {
    expect(documents.length).toBeGreaterThan(0);
  });

  test.each(documents)("%s is valid against the schema", (_name, document) => {
    const errors = validate(schema, parse(document));
    expect(errors.map((error) => error.message)).toEqual([]);
  });
});
