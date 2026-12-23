# Contribute to Unit

Found a wrong number? Open an [issue](https://github.com/coreify/unit/issues) with the input, the options you passed, what you got and what you expected.

## Set up

You need [Bun](https://bun.com) and Node.js 22 or higher to work on the package.

```bash
bun install --ignore-scripts
bun run ci
```

`bun run ci` checks the code style and types, builds the package and runs the tests.

## Before you open a pull request

- Add a test for what you changed.
- Add a line to `CHANGELOG.md` when users will notice the change.
- README code examples are run by the tests, so keep the result comment under each one exact.

## Measure speed

```bash
bun run bench
```

Add `--json` or `--csv` for output you can compare, and `--repeats` or `--sample-ms` for steadier numbers.
