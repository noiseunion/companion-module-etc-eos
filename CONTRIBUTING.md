# Contributing

## Getting started

1. Fork the repo and create a branch.
2. Run `yarn install`, then `yarn check` to make sure everything passes before you start.
3. Make your change, with tests.
4. Run `yarn check` again and open a pull request.

The [README](./README.md) lists the other commands and explains how the code is laid out.

To try a change on a real console, run `yarn package` and import the `.tgz` on Companion's **Modules** page. The version you had stays installed, so you can switch back.

## Code

- **One job per file.** If you need "and" to describe a file, split it.
- **Put code where it belongs.** Handlers react to messages from Eos. `EosClient` sends them. Definitions describe what Companion shows. `module.js` only connects the parts.
- **Keep differences between Eos versions in `src/compat`.** Everything else is written for Eos 3.
- **Pass in what you need.** Handlers get their dependencies as arguments, and shouldn't reach into the module.
- **Let the tools settle style.** ESLint and Prettier decide. If a lint rule gets in the way, simplify the code before disabling the rule.
- **Comment on why, not what.** Quirks in how Eos behaves are worth a comment.

## Don't break people's buttons

Action, feedback, variable, option and setting IDs are saved in users' Companion configs. Renaming or removing one breaks their buttons.

- Add new IDs instead of changing old ones.
- If you have to change one, add an upgrade script to the **end** of the list in `src/upgrades.js`. Never reorder or remove existing scripts.

## Tests

- Every change in behavior needs a test. For a bug, write the failing test first.
- `test/` mirrors `src/`.
- **Tests never use the network.** Real connections are blocked. Use `MockConsole` for the module, `MockSocket` for the connection, and `createHandlerContext()` for handlers.
- Use fake timers rather than waiting.
- Coverage can't drop below the limits in `package.json`.

When adding a message from Eos, copy its format from a real console or the [Eos OSC dictionary](https://www.etcconnect.com/WebDocs/Controls/EosFamilyOnlineHelp/en/Content/23_Show_Control/08_OSC/OSC_Dictionary.htm), not from memory.

## Commits

Start the message with a type:

| Type       | For                                         |
| ---------- | ------------------------------------------- |
| `feat`     | Something users can do that they couldn't   |
| `fix`      | A bug fix                                   |
| `perf`     | Making something faster                     |
| `refactor` | Changing the code without changing behavior |
| `test`     | Tests only                                  |
| `docs`     | Documentation only                          |
| `ci`       | GitHub Actions                              |
| `chore`    | Dependencies, tooling and version bumps     |

For example, `fix: update CIE values regardless of case`.

## Versions

We follow [semver](https://semver.org). The number goes up once per release, not once per change:

- **Major** if anything in the release breaks people's buttons.
- **Minor** if it adds features.
- **Patch** if it only fixes bugs.

Leave the version alone in feature and fix commits. `package.json` holds the version we're working towards. Raise it in a commit of its own, straight after a release.

## Releases

GitHub Actions builds these once the checks pass. Don't add the suffixes by hand.

| Branch    | What it's for              | Release                                                                                 |
| --------- | -------------------------- | --------------------------------------------------------------------------------------- |
| `develop` | Finished work, for testing | **Beta**, such as `2.4.0-noiseunion.beta.57`. Each push replaces the one before.        |
| `main`    | What people should install | **Latest**, such as `2.4.0-noiseunion.release`. One for each version in `package.json`. |
| `master`  | A copy of bitfocus's       | None                                                                                    |

Send pull requests to `develop`. To release, merge `develop` into `main`.

## Pull requests

- Keep each one to a single change. Send refactoring separately from features and fixes.
- Say what changed and why. A couple of sentences is usually enough.
- Say whether you tested on a real console, and which Eos version.
- Update `companion/HELP.md` if users will notice the change, and run `yarn docs`.
- CI has to pass.

## Licensing

By contributing, you agree to license your work under the project's [MIT license](./LICENSE).
