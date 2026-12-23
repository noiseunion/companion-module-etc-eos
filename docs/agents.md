# Guide for AI assistants

For an assistant helping someone **use** this module: setting up Companion buttons that control an ETC Eos lighting console. To change the module's code, read [AGENTS.md](../AGENTS.md) instead.

- [reference.md](./reference.md) has every ID, option and variable.
- [HELP.md](../companion/HELP.md) is what users read.

## Before you do anything

**Eos may be running a show.** Actions take effect straight away, on real lights, in front of an audience. Reading variables is safe. Before you press a button or send a command, make sure the person wants that now. Prefer a copy of the show for testing.

Be most careful with **Key: Go**, **Key: Stop/Back**, **Key: Blackout**, **Key: Run Cue**, **Key: Run Macro**, any intensity action, and any command with `Record`, `Update` or `Delete`.

## How it works

- The module sends OSC to Eos and keeps variables up to date from what Eos sends back. Eos sends changes by itself, so there's nothing to poll or refresh.
- Buttons read variables and run actions. They don't talk to Eos directly.
- The variables describe one Eos user, set by **User ID**. Selecting channels as a different user doesn't change them.

## Choosing an action

1. If there's an action for it, use that.
2. For anything you could type in Eos, use **Custom Command** (`custom_cmd`).
3. For a key on the console, use **Key: Press Key** (`press_key`), with a name from ETC's list of OSC keys, such as `live`, `blind`, `home` or `format`.
4. For anything else in ETC's [OSC dictionary](https://www.etcconnect.com/WebDocs/Controls/EosFamilyOnlineHelp/en/Content/23_Show_Control/08_OSC/OSC_Dictionary.htm), use `custom_osc`, or `send_multiple` if it needs arguments.

Look up OSC addresses and key names. Eos ignores ones it doesn't know, without an error.

## Writing commands

`custom_cmd` types on the Eos command line. With `after` set to `run`, it adds Enter for you, so don't write it.

| To                                         | `cmd`                                            |
| ------------------------------------------ | ------------------------------------------------ |
| Set a level                                | `Chan 1 Thru 10 At 50`                           |
| Go to a cue in no time                     | `Go_To_Cue 5 Time 0`                             |
| Name a cue list                            | `Go_To_Cue 2 / 5`                                |
| Record and label a group                   | `Chan 1 Thru 3 Record Group 20 Label Front wash` |
| Delete something, answering Eos's question | `Delete Group 20#`, as `#` is another Enter      |

- Words with a space on the key use `_`, as in `Go_To_Cue`. Eos quietly drops words it doesn't understand, so check the result.
- Commands run in whatever mode the user is in. The `cmd` variable starts with `LIVE` or `BLIND`.
- To build a command over several buttons, set `before` to `keep` and `after` to `add`.
- Soft keys change with the command line. If an action presses one straight after a command, add a wait of about 400 ms between them.

## Arguments for `send_multiple`

Separate them with spaces. The way you write each one sets its type, and Eos cares about the difference.

| Write   | Sends   |
| ------- | ------- |
| `1`     | Integer |
| `1.0`   | Float   |
| `"6.1"` | String  |

Send a target number with a decimal as a string.

## Using variables

- **Check whether it exists.** Labels exist only while their target is in the show, and `ds_` variables only once the bank is open. Companion shows `$NA` for a missing variable, which isn't the same as empty. In an expression, use `parseVariables("$(etc-eos:group_label_5)", "")` to get an empty string instead.
- **Don't count up to find what's there.** Numbers have gaps and decimals. Open direct selects instead.
- **Don't rely on a wheel's position.** Category 3, wheel 1 is red on one fixture and hue on another. Use `enc_red` for a particular parameter, or read the `_label`.
- **Don't check for a label to see if something exists.** An unnamed group has an empty label, and an unnamed palette, submaster or effect has a single space.
- Cue labels start with a space.
- `cue_active_timecode` is the time saved on the cue, not a running clock.

## Recipes

### A page of palettes, groups or submasters

1. On the button that opens it, run `ds_open` with `bank` `1`, a `type` such as `cp`, and `count` set to the number of buttons.
2. On button N, show `$(etc-eos:ds_1_N_label)`, and run `ds_press` with `bank` `1` and `number` N.
3. For more pages, run `ds_page` with `direction` `next` or `previous`. `ds_1_page` is the page number.

To type the number instead of pressing the direct select, such as for Record, use `ds_1_N_number`. It's empty when there's nothing on the button.

Cues and cue lists aren't available as direct selects.

### An encoder on a dial

Run `send_multiple` when it's turned:

- `osc_path`: `/eos/wheel/coarse/$(etc-eos:cat3_wheel_1_oscname)`
- `osc_args`: `1.0` for right, `-1.0` for left

Eos 2 moves further for each step than Eos 3, so use a smaller number there.

### A submaster on a dial or gauge

Show `sub_label_1` and `sub_level_1`, which goes from 0 to 100. Run `sub_intensity` with the new level. This needs the **Track submaster levels** setting, and the submaster has to be on one of the first 100 faders in Eos.

### A button that shows the current cue

Text: `$(etc-eos:cue_active_num)$(etc-eos:cue_active_label)`. Add the `active_cue` feedback to light it for one particular cue.

### A time on each cue

1. `Cue 1 / Timecode 1` links the cue list to an event list, once.
2. `Cue 5 Timecode 3015` sets 30 seconds and 15 frames.

## If it isn't working

Check these in order:

1. **Connection.** It should say OK, and `eos_version` should have a value. If not, check that OSC RX and TX are on in Eos, and that **Use TCP SLIP** is on for Eos 3.1 and later, and off for older versions.
2. **The command.** Read `cmd` after running it. Eos puts its errors there.
3. **The messages.** The connection's log in Companion shows each message sent and received, at the Debug level.
4. **Eos itself.** Look at the console. It's the only proof that something happened.
