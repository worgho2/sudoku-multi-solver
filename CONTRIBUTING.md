# Contributing

## [Code of Conduct](./.github/CODE_OF_CONDUCT.md)

Please read the text so that you understand how to conduct while contributing to this project.

## Semantic Versioning

This project uses [SemVer](https://semver.org/) for versioning.

## Sending a Pull Request

**Before submitting a pull request,** please make sure the following is done:

1. Fork [the repository](https://github.com/worgho2/sudoku-multi-solver) and create your branch from `main`.
2. If you've added code that should be tested, add tests!
3. If you've changed APIs, update the documentation.
4. Ensure the test suite passes (`npm test`).
5. Make sure your code lints and styles (`npm run lint && npm run format`).

### Commit messages

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/) (for example
`fix: reject boards without solution`), and a Git hook checks them. The changelog is generated from these messages.

### Development Workflow

After cloning, run `npm install` to fetch its dependencies. Then, you can run several commands:

-   `npm run build` builds the ES module and CommonJS bundles in the `lib` folder.
-   `npm run lint` checks the code style.
-   `npm run format` applies code formatting style.
-   `npm test` runs the complete test suite.
-   `npm run generate-pattern-regions` generates `src/pattern-regions.ts` from the pattern definitions in
    `scripts/generate-pattern-regions.ts`.
-   `npm run generate-docs` generates the pattern images and the [supported patterns](./docs/supported-patterns.md)
    page from `src/pattern-regions.ts`.

A pre-commit hook formats and lints the staged files.

Make sure that your pull request contains unit tests for any new functionality. This way we can ensure that we don't
break your code in the future.

### Adding a pattern

1. Add the pattern id to `src/patterns.ts`.
2. Add a function that returns the region (block) of each cell to `scripts/generate-pattern-regions.ts` and list it in
   `patterns` at the end of the file.
3. Run `npm run generate-pattern-regions` and `npm run generate-docs`.
4. Run `npm test`: the tests check that every pattern splits the board into N regions of N cells and that the solver
   solves it.

### License

This project is licensed under the MIT License, see the [LICENSE](LICENSE) file for details.
