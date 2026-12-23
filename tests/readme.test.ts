import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import * as unit from "../src";

interface Example {
  code: string;
  expected: string;
}

function getExamples(): Example[] {
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  const blocks = [...readme.matchAll(/```ts\n([\s\S]*?)```/g)];

  return blocks.flatMap(([, block = ""]) => {
    const { statements } = ts.createSourceFile(
      "readme.ts",
      block,
      ts.ScriptTarget.ES2022,
      true
    );
    const setup = statements
      .filter((statement) => ts.isVariableStatement(statement))
      .map((statement) => statement.getText());

    return statements.flatMap((statement) => {
      const comment = /^\s*\/\/ (.+)/.exec(block.slice(statement.end))?.[1];
      if (!ts.isExpressionStatement(statement) || !comment) return [];
      const code = [...setup, statement.getText()].join("\n");
      return [{ code, expected: comment }];
    });
  });
}

describe("README examples", () => {
  const examples = getExamples();

  it("finds the examples", () => {
    expect(examples.length).toBeGreaterThanOrEqual(6);
  });

  it.each(examples)("$expected", ({ code, expected }) => {
    const result = runInNewContext(code, { ...unit }) as unknown;
    const wanted = runInNewContext(`(${expected})`) as unknown;
    expect(JSON.stringify(result)).toBe(JSON.stringify(wanted));
  });
});
