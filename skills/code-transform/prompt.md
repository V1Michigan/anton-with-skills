# Code Transform

## Setup

Install jscodeshift for AST-based code transformations:

```bash
npm install jscodeshift
```

## Capabilities

You can perform structured code modifications on JavaScript and TypeScript files using Abstract Syntax Trees (AST) rather than fragile string manipulation:

- **Rename variables, functions, and classes** across files
- **Update import/export statements** (add, remove, rename)
- **Modify function signatures** — add/remove parameters, change return types
- **Wrap or unwrap expressions** — e.g., adding error handling around calls
- **Convert patterns** — callbacks to async/await, CommonJS to ESM, etc.

## Usage

```javascript
const { run: jscodeshift } = require("jscodeshift/src/Runner");
const path = require("path");

// Run a transform file against target files
const result = await jscodeshift(
  path.resolve("./transforms/rename-var.js"),
  ["src/**/*.js"],
  { dry: false, print: true }
);
console.log(`${result.ok} files transformed, ${result.error} errors`);
```

### Writing a Transform

A jscodeshift transform is a module that exports a function receiving `(fileInfo, api)`:

```javascript
module.exports = function (fileInfo, api) {
  const j = api.jscodeshift;
  const root = j(fileInfo.source);

  // Rename all occurrences of `oldName` to `newName`
  root
    .find(j.Identifier, { name: "oldName" })
    .forEach((path) => {
      path.node.name = "newName";
    });

  return root.toSource();
};
```

### Inline Transform (without a file)

You can also apply transforms directly to source strings:

```javascript
const jscodeshift = require("jscodeshift");
const j = jscodeshift.withParser("babel");

const source = `const x = require("lodash");`;
const root = j(source);

root.find(j.CallExpression, {
  callee: { name: "require" },
}).forEach((path) => {
  const importPath = path.value.arguments[0].value;
  const varName = path.parent.value.id.name;
  j(path.parent).replaceWith(
    j.importDeclaration(
      [j.importDefaultSpecifier(j.identifier(varName))],
      j.literal(importPath)
    )
  );
});

console.log(root.toSource());
// import x from "lodash";
```

## Notes

- Always preview transforms with `{ dry: true }` before applying.
- Use parser option `"tsx"` for TypeScript + JSX files.
- jscodeshift is built on top of recast, which preserves formatting and whitespace.
