/**
 * Generates TypeScript types for the GraphQL documents in src/api/documents/*.ts.
 *
 * For an operation named `Foo` it writes `FooQuery` (or `FooMutation`) for the result
 * and `FooVariables` for the variables to src/api/generated/operations.ts.
 * It reads the schema from schema/schema.json, so run `bun scripts/generate-schema.ts` first
 * when the backend changes.
 *
 * Usage: bun run generate
 */

import {
  buildClientSchema,
  getNamedType,
  isAbstractType,
  isEnumType,
  isInputObjectType,
  isListType,
  isNonNullType,
  isObjectType,
  isScalarType,
  Kind,
  parse,
  typeFromAST,
  validate,
  type GraphQLCompositeType,
  type GraphQLObjectType,
  type GraphQLOutputType,
  type GraphQLSchema,
  type GraphQLType,
  type IntrospectionQuery,
  type OperationDefinitionNode,
  type SelectionSetNode,
} from "graphql";
import { Glob } from "bun";

const introspection = (await Bun.file("schema/schema.json").json()) as IntrospectionQuery;
const schema: GraphQLSchema = buildClientSchema(introspection);

/** Names imported from ./schema.ts by the generated file. */
const schemaImports = new Set<string>(["Scalars"]);

function scalarType(name: string): string {
  return `Scalars["${name}"]`;
}

/** Indents every line after the first, so nested types line up inside an object literal. */
function indentNested(text: string): string {
  return text.replaceAll("\n", "\n  ");
}

/** Converts an output type and its selection into a TypeScript type. */
function outputType(type: GraphQLOutputType, selectionSet: SelectionSetNode | undefined): string {
  if (isNonNullType(type)) return nonNullOutputType(type.ofType, selectionSet);
  return `${nonNullOutputType(type, selectionSet)} | null`;
}

function nonNullOutputType(type: GraphQLOutputType, selectionSet: SelectionSetNode | undefined): string {
  if (isListType(type)) {
    const item = outputType(type.ofType, selectionSet);
    return item.includes(" | ") ? `Array<${item}>` : `${item}[]`;
  }
  if (isScalarType(type)) return scalarType(type.name);
  if (isEnumType(type)) {
    schemaImports.add(type.name);
    return type.name;
  }
  if (!selectionSet) throw new Error(`Missing selection set for ${String(type)}`);
  return selectionSetType(type as GraphQLCompositeType, selectionSet);
}

/**
 * Collects the fields selected on `parentType` as seen from `concreteType`:
 * inline fragments are included only when their type condition matches.
 */
function collectFields(
  parentType: GraphQLCompositeType,
  concreteType: GraphQLObjectType,
  selectionSet: SelectionSetNode,
  fields: Map<string, string>,
) {
  for (const selection of selectionSet.selections) {
    if (selection.kind === Kind.FIELD) {
      const name = selection.name.value;
      const key = selection.alias?.value ?? name;
      if (name === "__typename") {
        fields.set(key, `"${concreteType.name}"`);
        continue;
      }
      const field = concreteType.getFields()[name];
      if (!field) throw new Error(`Unknown field ${concreteType.name}.${name}`);
      fields.set(key, outputType(field.type, selection.selectionSet));
    } else if (selection.kind === Kind.INLINE_FRAGMENT) {
      const condition = selection.typeCondition?.name.value;
      const applies = !condition || condition === parentType.name || condition === concreteType.name;
      if (applies) collectFields(parentType, concreteType, selection.selectionSet, fields);
    } else {
      throw new Error("Fragment spreads are not supported; interpolate shared fields instead");
    }
  }
}

function objectLiteral(fields: Map<string, string>): string {
  const lines = [...fields].map(([key, tsType]) => `  ${key}: ${indentNested(tsType)};`);
  return `{\n${lines.join("\n")}\n}`;
}

function selectionSetType(type: GraphQLCompositeType, selectionSet: SelectionSetNode): string {
  // Interfaces and unions become a union with one member per possible type.
  const concreteTypes = isAbstractType(type) ? schema.getPossibleTypes(type) : [type as GraphQLObjectType];
  const members = concreteTypes.map((concreteType) => {
    const fields = new Map<string, string>();
    collectFields(type, concreteType, selectionSet, fields);
    return objectLiteral(fields);
  });
  return [...new Set(members)].join(" | ");
}

/** Converts an input type into a TypeScript type for a variable. */
function inputType(type: GraphQLType): string {
  if (isNonNullType(type)) return inputType(type.ofType).replace(/ \| null$/, "");
  if (isListType(type)) {
    const item = inputType(type.ofType);
    return `${item.includes(" | ") ? `Array<${item}>` : `${item}[]`} | null`;
  }
  const named = getNamedType(type);
  if (isScalarType(named)) return `${scalarType(named.name)} | null`;
  if (isEnumType(named) || isInputObjectType(named)) {
    schemaImports.add(named.name);
    return `${named.name} | null`;
  }
  throw new Error(`Unsupported input type ${String(type)}`);
}

function variablesType(operation: OperationDefinitionNode): string {
  const definitions = operation.variableDefinitions ?? [];
  if (definitions.length === 0) return "Record<string, never>";
  const lines = definitions.map((definition) => {
    const type = typeFromAST(schema, definition.type as any);
    if (!type) throw new Error(`Unknown variable type in ${operation.name?.value}`);
    const optional = isNonNullType(type) && !definition.defaultValue ? "" : "?";
    return `  ${definition.variable.name.value}${optional}: ${inputType(type)};`;
  });
  return `{\n${lines.join("\n")}\n}`;
}

function rootType(operation: OperationDefinitionNode): GraphQLObjectType {
  const type = operation.operation === "mutation" ? schema.getMutationType() : schema.getQueryType();
  if (!type || !isObjectType(type)) throw new Error(`Unsupported operation ${operation.operation}`);
  return type;
}

const output: string[] = [];
const seenNames = new Map<string, string>();
const glob = new Glob("src/api/documents/*.ts");
const files = [...glob.scanSync(".")].sort();

for (const file of files) {
  const module = await import(`../${file}`);
  for (const [exportName, document] of Object.entries(module)) {
    // Shared selections (see documents/fields.ts) are strings too; only operations start with a keyword.
    if (typeof document !== "string" || !/^\s*(query|mutation)\b/.test(document)) continue;
    const ast = parse(document);
    const errors = validate(schema, ast);
    if (errors.length > 0) {
      throw new Error(`${file} ${exportName} is invalid:\n${errors.map((error) => `  ${error.message}`).join("\n")}`);
    }
    for (const definition of ast.definitions) {
      if (definition.kind !== Kind.OPERATION_DEFINITION) continue;
      const name = definition.name?.value;
      if (!name) throw new Error(`${file} ${exportName} has an anonymous operation`);
      if (seenNames.has(name)) throw new Error(`Operation ${name} is defined in both ${seenNames.get(name)} and ${file}`);
      seenNames.set(name, file);

      const suffix = definition.operation === "mutation" ? "Mutation" : "Query";
      const resultType = selectionSetType(rootType(definition), definition.selectionSet);
      output.push(`/** ${file} \`${exportName}\` */\nexport type ${name}${suffix} = ${resultType};`);
      output.push(`export type ${name}Variables = ${variablesType(definition)};`);
    }
  }
}

const header = [
  "// This file is generated by scripts/generate-operations.ts. Do not edit it by hand.",
  `import type {\n${[...schemaImports].sort().map((name) => `  ${name},`).join("\n")}\n} from "./schema.ts";`,
];
await Bun.write("src/api/generated/operations.ts", [...header, "", output.join("\n\n"), ""].join("\n"));
console.log(`Wrote src/api/generated/operations.ts (${seenNames.size} operations)`);
