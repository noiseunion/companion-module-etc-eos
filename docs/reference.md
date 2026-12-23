# Reference

Every setting, action, feedback and variable, with the IDs used in Companion's configs.

This file is generated from the code. To change it, run `yarn docs`.

## Settings

- `host` (textinput): Target IP.
- `user_id` (textinput): User ID. Default: `1`.
- `use_slip` (checkbox): Use TCP SLIP. Default: `false`.
- `num_labels` (number): Labels to track (-1 for all). The most groups to track, the most presets, and so on. Default: `-1`.
- `sub_levels` (checkbox): Track submaster levels. Default: `false`.

## Actions

### Custom Command

ID: `custom_cmd`

- `before` (dropdown): Before. One of `clear` (Clear command line), `keep` (Keep command line). Clear or keep any existing command. Default: `clear`.
- `cmd` (textinput): Command. The command to run. Accepts variables.
- `after` (dropdown): After. One of `add` (Add to command line), `run` (Run this command). Add the command to the command line or run it. Default: `run`.

### Custom Command (OSC)

ID: `custom_osc`

- `osc_path` (textinput): OSC path. Default: `/eos/path`. Accepts variables.

### Custom Command (OSC) with args

ID: `send_multiple`

- `osc_path` (textinput): OSC Path. Default: `/eos/path`. Accepts variables.
- `osc_args` (textinput): Arguments. Default: `1 "test" 2.5`. Accepts variables.

### Key: Blackout

ID: `blackout`

No options.

### Key: Go

ID: `next_cue`

No options.

### Key: Stop/Back

ID: `stop_back`

No options.

### Key: Press Key

ID: `press_key`

- `key` (textinput): Key. See the module's help for information Default: `1`. Accepts variables.

### Softkey

ID: `softkey`

- `key` (textinput): Softkey. Default: `1`. Accepts variables.
- `button` (dropdown): State. One of `press` (Press and Release), `hold` (Press and Hold), `release` (Release). Default: `press`.

### Key: Run Cue

ID: `run_cue`

- `list` (textinput): Cue List. Default: `1`. Accepts variables.
- `number` (textinput): Cue Number. Default: `1`. Accepts variables.

### Key: Run Macro

ID: `run_macro`

- `macro` (textinput): Macro. Default: `1`. Accepts variables.

### Fire Preset

ID: `fire_preset`

- `preset` (textinput): Preset. Default: `1`. Accepts variables.

### Submaster Bump

ID: `sub_bump`

- `sub` (textinput): Submaster. Default: `1`. Accepts variables.
- `button` (dropdown): State. One of `press` (Press and Release), `hold` (Press and Hold), `release` (Release). Default: `press`.

### Channel Intensity

ID: `channel_intensity`

- `id` (textinput): Channel. Default: `1`. Accepts variables.
- `value` (textinput): Value. A percentage from 0 to 100, or 'out', 'full', 'min', 'max'. Default: `100`. Accepts variables.

### Group Intensity

ID: `group_intensity`

- `id` (textinput): Group. Default: `1`. Accepts variables.
- `value` (textinput): Value. A percentage from 0 to 100, or 'out', 'full', 'min', 'max'. Default: `100`. Accepts variables.

### Submaster Intensity

ID: `sub_intensity`

- `id` (textinput): Submaster. Default: `1`. Accepts variables.
- `value` (textinput): Value. A percentage from 0 to 100, or 'out', 'full', 'min', 'max'. Default: `100`. Accepts variables.

### Direct Selects: Open

ID: `ds_open`

- `bank` (textinput): Bank. Use a different one for each set of buttons. Default: `1`. Accepts variables.
- `type` (dropdown): Show. One of `group` (Groups), `ip` (Intensity palettes), `fp` (Focus palettes), `cp` (Color palettes), `bp` (Beam palettes), `preset` (Presets), `sub` (Submasters), `fx` (Effects), `macro` (Macros), `snap` (Snapshots), `ms` (Magic sheets), `scene` (Scenes), `curve` (Curves), `pixmap` (Pixel maps), `chan` (Channels). Default: `group`.
- `count` (textinput): Number of buttons. Default: `20`. Accepts variables.
- `flexi` (checkbox): Flexi. Leave out empty numbers, apart from one after each gap. Default: `true`.

### Direct Selects: Change Page

ID: `ds_page`

- `bank` (textinput): Bank. Use a different one for each set of buttons. Default: `1`. Accepts variables.
- `direction` (dropdown): Go to. One of `next` (Next page), `previous` (Previous page). Default: `next`.

### Direct Selects: Press Button

ID: `ds_press`

- `bank` (textinput): Bank. Use a different one for each set of buttons. Default: `1`. Accepts variables.
- `number` (textinput): Button. Default: `1`. Accepts variables.
- `button` (dropdown): State. One of `press` (Press and Release), `hold` (Press and Hold), `release` (Release). Default: `press`.

## Feedbacks

### When macro is firing

ID: `macroisfired`

- `number` (textinput): Macro ID. Default: `1`.

### When cue is pending

ID: `pending_cue`

- `list` (textinput): Cue List. Default: `1`.
- `number` (textinput): Cue Number. Default: `1`.

### When cue is active

ID: `active_cue`

- `list` (textinput): Cue List. Default: `1`.
- `number` (textinput): Cue Number. Default: `1`.

### When cue is the previous cue

ID: `previous_cue`

- `list` (textinput): Cue List. Default: `1`.
- `number` (textinput): Cue Number. Default: `1`.

### When connection to console changes

ID: `connected`

- `connected` (checkbox): Is connected. Default: `true`.

## Variables

On a button, write these as `$(etc-eos:cue_active_num)`. Use the connection's own label if it isn't `etc-eos`.

- `cue_active_list`: The active cue list number
- `cue_active_num`: The active cue number
- `cue_active_label`: The active cue label
- `cue_active_duration`: The active cue duration in seconds
- `cue_active_timecode`: The active cue timecode
- `cue_active_intensity`: The active cue intensity percent
- `cue_pending_list`: The pending cue list number
- `cue_pending_num`: The pending cue number
- `cue_pending_label`: The pending cue label
- `cue_pending_duration`: The pending cue duration in seconds
- `cue_pending_timecode`: The pending cue timecode
- `cue_previous_list`: The previous cue list number
- `cue_previous_num`: The previous cue number
- `cue_previous_label`: The previous cue label
- `cue_previous_duration`: The previous cue duration in seconds
- `cue_previous_timecode`: The previous cue timecode
- `cmd`: The current command line output for the user
- `show_name`: The name of the show
- `eos_version`: The Eos software version
- `fixture_library_version`: The fixture library version
- `gel_swatch_type`: The gel swatch type
- `hue`: Current hue value
- `saturation`: Current saturation value
- `macro_fired`: Currently firing macro ID
- `last_macro`: Last macro that was fired
- `catC_wheel_count`: Count of encoders in category C
- `catC_wheel_W_label`: Encoders category C wheel W Label
- `catC_wheel_W_stringval`: Encoders category C wheel W String Value
- `catC_wheel_W_floatval`: Encoders category C wheel W Float Value
- `catC_wheel_W_oscname`: Encoders category C wheel W param name
- `softkey_label_N`: Soft key N's label
- `sub_level_N`: submaster N's level in percent
- `sub_type_N`: submaster N's type
- `ds_B_name`: Direct selects bank B: what it's showing
- `ds_B_page`: Direct selects bank B: page number
- `ds_B_N_label`: Direct selects bank B: button N's label
- `ds_B_N_number`: Direct selects bank B: button N's number in Eos

### Labels

`TYPE_label_N` is the label of number N. It only exists while N is in the show. N can be a decimal, such as `group_label_6.1`.

TYPE is one of `group`, `preset`, `macro`, `ip`, `fp`, `cp`, `bp`, `sub`, `fx`.

### Encoders

These follow the selected channels, and are empty when they don't have that parameter. Add `_stringval` for the text Eos shows, or `_floatval` for the number.

- `enc_intensity`
- `enc_background_intensity`
- `enc_zoom`
- `enc_edge`
- `enc_iris`
- `enc_pan`
- `enc_tilt`
- `enc_x_focus`
- `enc_y_focus`
- `enc_z_focus`
- `enc_red`
- `enc_green`
- `enc_blue`
- `enc_red_main`
- `enc_green_main`
- `enc_blue_main`
- `enc_white_main`
- `enc_bgnd_red`
- `enc_bgnd_grn`
- `enc_bgnd_blu`
- `enc_bgnd_whi`
- `enc_white`
- `enc_cyan`
- `enc_magenta`
- `enc_yellow`
- `enc_amber`
- `enc_lime`
- `enc_indigo`
- `enc_uv`
- `enc_red_adj`
- `enc_green_adj`
- `enc_blue_adj`
- `enc_white_adj`
- `enc_cyan_adj`
- `enc_magenta_adj`
- `enc_yellow_adj`
- `enc_amber_adj`
- `enc_lime_adj`
- `enc_indigo_adj`
- `enc_hue`
- `enc_cto`
- `enc_ctb`
- `enc_color_select`
- `enc_color_mix_mspeed`
- `enc_ctc`
- `enc_shutter_strobe`
- `enc_saturationv2`
- `enc_saturation`
- `enc_diffusion`
- `enc_diffusion_2`
- `enc_edge_distance`
- `enc_position_mspeed`
- `enc_position_blink`
- `enc_color_mix`
- `enc_color_mix_2`
- `enc_background_color_mix`
- `enc_cmixmaft`
- `enc_cmixmart`
- `enc_color_temperature`
- `enc_cri`
- `enc_angle_a`
- `enc_angle_b`
- `enc_angle_c`
- `enc_angle_d`
- `enc_thrust_a`
- `enc_thrust_b`
- `enc_thrust_c`
- `enc_thrust_d`
- `enc_frame_assembly`
- `enc_gobo_select`
- `enc_gobo_ind_spd`
- `enc_gobo_select_2`
- `enc_gobo_ind_spd_2`
- `enc_gobo_select_3`
- `enc_gobo_ind_spd_3`
- `enc_beam_fx_select`
- `enc_beam_fx_ind_spd`
- `enc_beam_fx_select_2`
- `enc_beam_fx_ind_spd_2`
- `enc_animation_select`
- `enc_animation_ind_spd`
- `enc_cooling_fan`
- `enc_dim_curve`
- `enc_global_mspeed`
- `enc_lt_diffusion`
- `enc_med_diffusion`
- `enc_color_mix_mode`
- `enc_edge_mode`
- `enc_edge_adjust`
- `enc_effect_macros`
- `enc_form_mspeed`
- `enc_tint`
- `enc_color_mix_mode_2`
- `enc_color_crossfade`
- `enc_cie_x`
- `enc_cie_y`
- `enc_cie_x_2`
- `enc_cie_y_2`
- `enc_cie_x_3`
- `enc_cie_y_3`
- `enc_cie_x_4`
- `enc_cie_y_4`
- `enc_cie_x_5`
- `enc_cie_y_5`
- `enc_cie_x_6`
- `enc_cie_y_6`
- `enc_cie_x_7`
- `enc_cie_y_7`
- `enc_cie_x_8`
- `enc_cie_y_8`

## Direct select types

- `group`: Groups
- `ip`: Intensity palettes
- `fp`: Focus palettes
- `cp`: Color palettes
- `bp`: Beam palettes
- `preset`: Presets
- `sub`: Submasters
- `fx`: Effects
- `macro`: Macros
- `snap`: Snapshots
- `ms`: Magic sheets
- `scene`: Scenes
- `curve`: Curves
- `pixmap`: Pixel maps
- `chan`: Channels
