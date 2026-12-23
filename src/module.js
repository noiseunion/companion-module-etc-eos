const { InstanceBase, InstanceStatus } = require('@companion-module/base')
const { translateMessage } = require('./compat')
const { getConfigFields, labelLimit, eosPort, requiresReconnect } = require('./config')
const { getActionDefinitions } = require('./definitions/actions')
const { getFeedbackDefinitions } = require('./definitions/feedbacks')
const { getPresetDefinitions } = require('./definitions/presets')
const { getVariableDefinitions, blankValues } = require('./definitions/variables')
const { createRouter } = require('./handlers')
const { EosClient } = require('./osc/client')
const { EosConnection } = require('./osc/connection')
const { ConsoleSync } = require('./state/console-sync')
const { CueTimecodes } = require('./state/cue-timecodes')
const { DirectSelects } = require('./state/direct-selects')
const { LabelBook } = require('./state/label-book')
const { StateStore } = require('./state/store')
const { SubmasterLevels } = require('./state/submaster-levels')
const { SubmasterTypes } = require('./state/submaster-types')
const { Timers } = require('./state/timers')
const { WheelBank } = require('./state/wheel-bank')

// Labels arrive one at a time, so wait for a pause before listing them again.
const LIST_SETTLE_MS = 200

/** Connects Companion to Eos: builds the parts, wires them together, and follows Companion's lifecycle. */
class EosModule extends InstanceBase {
	async init(config) {
		this.config = config
		this.build()
		this.defineActionsAndFeedbacks()
		this.defineVariablesAndPresets()
		this.connect()
	}

	async destroy() {
		this.disconnect()
	}

	async configUpdated(config) {
		const previous = this.config
		this.config = config

		if (requiresReconnect(previous, config)) {
			this.disconnect()
			await this.init(config)
		} else if (labelLimit(previous) !== labelLimit(config) || previous.sub_levels !== config.sub_levels) {
			this.defineVariablesAndPresets()
			if (this.store.get('connected')) this.sync.start()
		}
	}

	getConfigFields() {
		return getConfigFields()
	}

	build() {
		const checkFeedbacks = (...ids) => this.checkFeedbacks(...ids)
		const getConfig = () => this.config

		this.timers = new Timers()
		this.wheels = new WheelBank()
		this.store = new StateStore((values) => this.setVariableValues(values))
		this.client = new EosClient((address, args) => this.send(address, args))
		this.submasterTypes = new SubmasterTypes({ store: this.store })
		this.labels = new LabelBook({
			client: this.client,
			store: this.store,
			getConfig,
			onListChanged: () => this.timers.restart('labels', () => this.defineLabels(), LIST_SETTLE_MS),
			onMissing: (type, number) => {
				if (type === 'sub') this.submasterTypes.missing(number)
			},
		})
		this.timecodes = new CueTimecodes({ client: this.client, store: this.store })
		this.submasterLevels = new SubmasterLevels({
			client: this.client,
			store: this.store,
			isEnabled: () => Boolean(this.config.sub_levels),
		})
		this.directSelects = new DirectSelects({
			client: this.client,
			store: this.store,
			onBankChanged: () => this.defineVariables(),
		})
		this.sync = new ConsoleSync({
			client: this.client,
			store: this.store,
			labels: this.labels,
			timecodes: this.timecodes,
			submasterLevels: this.submasterLevels,
			directSelects: this.directSelects,
			getConfig,
			onReset: () => {
				this.resetEncoders()
				checkFeedbacks('pending_cue', 'active_cue', 'previous_cue', 'connected', 'macroisfired')
			},
		})
		this.router = createRouter({
			client: this.client,
			store: this.store,
			sync: this.sync,
			labels: this.labels,
			timecodes: this.timecodes,
			submasterLevels: this.submasterLevels,
			submasterTypes: this.submasterTypes,
			directSelects: this.directSelects,
			wheels: this.wheels,
			timers: this.timers,
			getConfig,
			checkFeedbacks,
		})
	}

	defineActionsAndFeedbacks() {
		this.setActionDefinitions(getActionDefinitions(this.client, this.directSelects))
		this.setFeedbackDefinitions(getFeedbackDefinitions(this.store))
	}

	defineVariablesAndPresets() {
		const variables = this.defineVariables()
		this.setVariableValues({ ...blankValues(variables), ...this.store.values, ...this.trackedValues() })
		this.definePresets()
	}

	/** The labels in the show have changed. */
	defineLabels() {
		this.defineVariables()
		this.definePresets()
	}

	definePresets() {
		this.setPresetDefinitions(getPresetDefinitions(this.labels.numbers('macro')))
	}

	/** Companion drops values for variables it doesn't know yet, so publish labels and levels again afterwards. */
	defineVariables() {
		const variables = getVariableDefinitions(this.config, this.labels.targets(), this.directSelects.sizes())
		this.setVariableDefinitions(variables)
		this.setVariableValues(this.trackedValues())
		return variables
	}

	/** What we know regardless of the selected channel. */
	trackedValues() {
		return {
			...this.labels.toVariables(),
			...this.submasterLevels.toVariables(),
			...this.submasterTypes.toVariables(),
			...this.directSelects.toVariables(),
		}
	}

	connect() {
		if (!this.config.host) {
			this.updateStatus(InstanceStatus.BadConfig, 'Target IP is not set')
			return
		}

		this.updateStatus(InstanceStatus.Disconnected)
		this.connection = new EosConnection({
			host: this.config.host,
			port: eosPort(this.config),
			useSlip: this.config.use_slip,
		})
		this.connection.on('connect', () => {
			this.setConnected(true)
			this.sync.start()
		})
		this.connection.on('disconnect', () => this.setConnected(false))
		this.connection.on('message', (message) => this.receive(message))
		this.connection.on('error', (error) => {
			// Failed reconnects would otherwise fill the log.
			if (this.store.get('connected')) this.log('error', `Error: ${error.message}`)
		})
		this.connection.open()
	}

	disconnect() {
		this.timers.cancelAll()
		this.connection?.close()
		this.connection = undefined
	}

	setConnected(connected) {
		const changed = this.store.get('connected') !== connected
		this.store.set({ connected })
		this.updateStatus(connected ? InstanceStatus.Ok : InstanceStatus.Disconnected)
		if (changed) this.checkFeedbacks('connected')
	}

	/** Eos is about to send every wheel again. */
	resetEncoders() {
		this.timers.cancel('wheels')
		this.wheels.clear()
		this.store.publish(this.wheels.changes())
	}

	send(address, args = []) {
		if (!this.connection) return
		if (!address.startsWith('/')) {
			this.log('warn', `Not sending "${address}". An OSC path has to start with "/".`)
			return
		}
		this.log('debug', `Sending ${address} ${JSON.stringify(args)}`)
		this.connection.send(address, args)
	}

	receive(message) {
		this.log('debug', `Received ${message.address} ${JSON.stringify(message.args)}`)
		try {
			this.router.dispatch(translateMessage(message))
		} catch (error) {
			this.log('error', `Could not handle ${message.address}: ${error.message}`)
		}
	}
}

module.exports = { EosModule }
