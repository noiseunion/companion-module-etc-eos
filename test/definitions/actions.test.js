const { getActionDefinitions } = require('../../src/definitions/actions')
const { EosClient } = require('../../src/osc/client')
const { int, float, string } = require('../../src/osc/arguments')

const context = { parseVariablesInString: async (text) => String(text).replace('$(this:number)', '12') }

async function run(action, options = {}) {
	const send = jest.fn()
	const client = new EosClient(send)
	const directSelects = { open: (bank, settings) => client.openDirectSelects(bank, settings) }
	await getActionDefinitions(client, directSelects)[action].callback({ options }, context)
	const [address, args = []] = send.mock.calls[0] ?? []
	return [address, args]
}

test.each([
	['custom_cmd', { before: 'clear', cmd: 'Chan $(this:number)', after: 'run' }, '/eos/newcmd', [string('Chan 12#')]],
	['custom_cmd', { before: 'keep', cmd: 'At 50', after: 'add' }, '/eos/cmd', [string('At 50')]],
	['custom_cmd', { before: 'clear', after: 'run' }, '/eos/newcmd', [string('#')]],
	['custom_osc', {}, '', []],
	['send_multiple', {}, '', []],
	['custom_osc', { osc_path: '/eos/key/$(this:number)' }, '/eos/key/12', []],
	['send_multiple', { osc_path: '/eos/x', osc_args: '1.5 $(this:number)' }, '/eos/x', [float(1.5), int(12)]],
	['blackout', {}, '/eos/key/blackout', []],
	['next_cue', {}, '/eos/key/go_0', [float(1)]],
	['stop_back', {}, '/eos/key/stop', [float(1)]],
	['press_key', { key: 'live' }, '/eos/key/live', []],
	['softkey', { key: '$(this:number)', button: 'hold' }, '/eos/softkey/12', [float(1)]],
	['run_cue', { list: '1', number: '$(this:number)' }, '/eos/cue/1/12/fire', []],
	['run_macro', { macro: '$(this:number)' }, '/eos/macro/fire', [int(12)]],
	['fire_preset', { preset: '3' }, '/eos/preset/3/fire', []],
	['sub_bump', { sub: '3', button: 'release' }, '/eos/sub/3/fire', [float(0)]],
	['channel_intensity', { id: '$(this:number)', value: '50' }, '/eos/chan/12', [float(50)]],
	['group_intensity', { id: '1', value: 'full' }, '/eos/group/1/full', []],
	['sub_intensity', { id: '1', value: '25' }, '/eos/sub/1', [float(0.25)]],
	['ds_open', { bank: '1', type: 'group', count: '$(this:number)', flexi: true }, '/eos/ds/1/group/flexi/12', []],
	['ds_open', { bank: '2', type: 'cp', count: '500', flexi: false }, '/eos/ds/2/cp/100', []],
	['ds_open', { bank: '1', type: 'cp', count: 'abc', flexi: true }, undefined, []],
	['ds_page', { bank: '1', direction: 'next' }, '/eos/ds/1/page/1', []],
	['ds_page', { bank: '1', direction: 'previous' }, '/eos/ds/1/page/-1', []],
	['ds_page', { bank: '', direction: 'next' }, undefined, []],
	['ds_press', { bank: '1', number: '$(this:number)', button: 'press' }, '/eos/ds/1/12', []],
	['ds_press', { bank: '1', number: '3', button: 'release' }, '/eos/ds/1/3', [float(0)]],
	['ds_press', { bank: '1', number: '', button: 'press' }, undefined, []],
])('%s with %j', async (action, options, address, args) => {
	expect(await run(action, options)).toEqual([address, args])
})
