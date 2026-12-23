# AGENTS.md

For coding agents working on this repository. To help someone use the module instead, read [docs/agents.md](./docs/agents.md).

A Bitfocus Companion module that controls ETC Eos lighting consoles over OSC. This is noiseunion's restructured fork of [bitfocus/companion-module-etc-eos](https://github.com/bitfocus/companion-module-etc-eos), based on 2.3.0.

The layout and commands are in [README.md](./README.md), and the rules for changes are in [CONTRIBUTING.md](./CONTRIBUTING.md). Read and follow both.

## Commands

- `yarn check` runs everything CI does except packaging. Run it before calling a change done.
- `yarn jest test/handlers/labels.test.js` runs one file. Add `-t "name"` for one test.
- `yarn docs` rebuilds `docs/reference.md`. Run it after changing a setting, action, feedback or variable, and update `companion/HELP.md` by hand. A test fails if you forget either.
- `yarn package` builds the `.tgz`. Run it after changing dependencies or `src/main.js`, since tests don't cover bundling.

Use the Yarn version in `package.json`, through Corepack. Don't use npm to install, and commit `yarn.lock` with any dependency change.

## Conventions

- Plain JavaScript with CommonJS `require`. There's no TypeScript or build step before `yarn package`.
- `src/main.js` only registers the module. Don't put anything else there, or import it in tests.
- State goes through `StateStore`: `publish()` for values that are also variables, `set()` for the rest.
- Delays go through `Timers`, so they're cancelled when the module shuts down.
- Message handlers get `{ address, params, values }`. `params` are regex captures, so they're always strings.

## Eos behavior to know about

- Port 3032 puts a length before each packet, and port 3037 uses SLIP. The `osc` package only supports SLIP over TCP, so `src/osc/framing.js` handles both. Don't replace it with `osc.TCPSocketPort`.
- Eos sends encoder wheels one at a time, without saying how many are coming. `handlers/wheels.js` waits for a pause before grouping them.
- Wheel numbers change with the selected fixture. Use the wheel's name, not its number.
- Wheel names vary in case and spelling between fixtures.
- Asking for a target that doesn't exist gets a reply without `/list/` in the address.
- `LabelBook` finds targets by asking for a count, then each one by position. That's the only way to find decimal numbers. `notify` messages say which ones changed.
- A cue's timecode lives in an event list. Editing it sends `notify/event`, not `notify/cue`.
- Companion throws away values for variables that aren't defined. Define a variable before setting it.
- Label variables only exist while their target is in the show. Companion shows `$NA` for the rest.
- Eos repeats the active cue throughout a fade, so check whether it's a different cue before asking about it.
- Eos doesn't report submaster levels, only faders in an OSC bank. `/eos/reset` removes the bank, so `ConsoleSync.start()` sets it up again.
- Direct select banks go away with `/eos/reset` too. While one is open, Eos sends all of it again after any edit, so there's no need to ask.
- Fader levels arrive on `/eos/fader/<bank>/<fader>`, without `out`, and before the fader's name.
- Eos sends changes by itself once we're connected, including the new wheels when a channel is selected. Don't reset or request anything on channel changes.
- When the selection changes, Eos sends the wheels that changed, and a nameless one (`'  [0]'`) for each that no longer applies.
- Command line errors arrive as text in the command line, written as either `Error:` or `Error :`.

## Other versions of Eos

Handlers and parsers are written for the messages Eos 3 sends. When another version sends something different, add a translation under `src/compat/<version>` and list it in `src/compat/index.js`. Don't check versions anywhere else.

Eos 2.9 sends a wheel's text and category, but not its level. It also has no SLIP port, so "Use TCP SLIP" has to be off.

## Watch out for

- IDs for actions, feedbacks, variables, options and settings are a public API. See CONTRIBUTING.md.
- Cue labels start with a space (`' Drums'`). That matches 2.3.0, so leave it unless asked.
- A new `net.Socket` reports `readyState` as `open` before it connects, so don't use it to check for a connection.
- Don't force `ajv` to version 8 with `resolutions`. ESLint needs version 6 and stops working.
- Follow semver, and don't change the version for each feature. See Versions in CONTRIBUTING.md.
- `version` in `companion/manifest.json` stays `0.0.0`. The build fills it in from `package.json`.
- Never send actions to a real console unless asked. It may be running a show.
