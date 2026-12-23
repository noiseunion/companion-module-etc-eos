# companion-module-etc-eos

[![Coverage Status](https://coveralls.io/repos/github/noiseunion/companion-module-etc-eos/badge.svg?branch=develop)](https://coveralls.io/github/noiseunion/companion-module-etc-eos?branch=develop)

Controls ETC Eos family consoles from [Bitfocus Companion](https://bitfocus.io/companion).

Download a build from [Releases](https://github.com/noiseunion/companion-module-etc-eos/releases), and import the `.tgz` on Companion's **Modules** page.

## Documentation

| Read                                 | For                                                       |
| ------------------------------------ | --------------------------------------------------------- |
| [HELP.md](./companion/HELP.md)       | Setting it up and using it. Companion shows this too      |
| [reference.md](./docs/reference.md)  | Every setting, action, feedback and variable, with its ID |
| [CONTRIBUTING.md](./CONTRIBUTING.md) | Changing the code, testing it, and releases               |
| [docs/agents.md](./docs/agents.md)   | AI assistants helping someone use the module              |
| [AGENTS.md](./AGENTS.md)             | AI assistants changing the code                           |

See [LICENSE](./LICENSE) for the license.

## Development

See [CONTRIBUTING.md](./CONTRIBUTING.md) before sending a change.

Needs Node.js 22 or later, and [Corepack](https://github.com/nodejs/corepack) for Yarn.

| Command              | What it does                                              |
| -------------------- | --------------------------------------------------------- |
| `yarn install`       | Installs dependencies                                     |
| `yarn test`          | Runs the tests                                            |
| `yarn test:coverage` | Runs the tests, and fails if too little is covered        |
| `yarn lint`          | Runs ESLint                                               |
| `yarn format`        | Formats everything with Prettier                          |
| `yarn check`         | Runs everything CI checks                                 |
| `yarn docs`          | Rebuilds the reference                                    |
| `yarn package`       | Builds a `.tgz` to import on Companion's **Modules** page |

## How it fits together

| Path               | Responsibility                                                   |
| ------------------ | ---------------------------------------------------------------- |
| `src/module.js`    | Follows Companion's lifecycle, and wires the parts together      |
| `src/config.js`    | The module's settings                                            |
| `src/osc/`         | Talking to Eos: the connection, framing, routing and commands    |
| `src/compat/`      | Translating messages from other versions of Eos                  |
| `src/handlers/`    | Reacting to messages from Eos, with one file per kind of message |
| `src/parsers/`     | Turning Eos's text into values                                   |
| `src/state/`       | What we know about the console                                   |
| `src/definitions/` | What Companion offers: actions, feedbacks, variables and presets |
| `test/`            | Mirrors `src/`. Uses a mock console, and blocks real connections |

A message from Eos goes through `EosConnection`, `MessageRouter`, a handler, then `StateStore`, which updates
Companion's variables. An action goes through `EosClient`, then `EosConnection`.

To follow something new from Eos, add a handler and register it in `src/handlers/index.js`. To send something new, add a
method to `EosClient` and an action that calls it.
