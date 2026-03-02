const fs = require("fs");
const path = require("path");
const os = require("os");

module.exports = {
  name: "run_code_transform",
  description:
    "Apply a jscodeshift AST transform to JavaScript or TypeScript source code. Provide the transform as inline code and the target source to modify.",
  schema: {
    type: "object",
    properties: {
      transform: {
        type: "string",
        description:
          "jscodeshift transform module source code. Must export a function(fileInfo, api).",
      },
      source: {
        type: "string",
        description: "The source code to transform",
      },
      parser: {
        type: "string",
        enum: ["babel", "tsx", "ts", "flow"],
        description: "Parser to use (default: babel)",
        default: "babel",
      },
    },
    required: ["transform", "source"],
  },
  handler: async ({ transform, source, parser = "babel" }) => {
    const jscodeshift = require("jscodeshift").withParser(parser);

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "codemod-"));
    const transformPath = path.join(tmpDir, "transform.js");
    fs.writeFileSync(transformPath, transform);

    try {
      const transformFn = require(transformPath);
      const fileInfo = { path: "input.js", source };
      const api = {
        jscodeshift,
        j: jscodeshift,
        stats: () => {},
        report: () => {},
      };

      const result = transformFn(fileInfo, api);
      return {
        ok: true,
        output: typeof result === "string" ? result : source,
        changed: result !== undefined && result !== null && result !== source,
      };
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  },
};
