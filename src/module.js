const { InstanceBase, InstanceStatus } = require('@companion-module/base')
const { getConfigFields, labelsToPoll, eosPort, requiresReconnect } = require('./config')
const { getActionDefinitions } = require('./definitions/actions')
const { getFeedbackDefinitions } = require('./definitions/feedbacks')
const { getPresetDefinitions } = require('./definitions/presets')
const { getVariableDefinitions, blankValues, blankEncoderValues } = require('./definitions/variables')
const { createRouter } = require('./handlers')
const { EosClient } = require('./osc/client')
const { EosConnection } = require('./osc/connection')
const { ConsoleSync } = require('./state/console-sync')
const { StateStore } = require('./state/store')
const { Timers } = require('./state/timers')
const { WheelBank } = require('./state/wheel-bank')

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
		} else if (labelsToPoll(previous) !== labelsToPoll(config)) {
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
		this.sync = new ConsoleSync({
			client: this.client,
			store: this.store,
			getConfig,
			onReset: () => checkFeedbacks('pending_cue', 'active_cue', 'previous_cue', 'connected', 'macroisfired'),
		})
		this.router = createRouter({
			client: this.client,
			store: this.store,
			sync: this.sync,
			wheels: this.wheels,
			timers: this.timers,
			getConfig,
			checkFeedbacks,
			onChannelChanged: () => this.resetEncoders(),
		})
	}

	defineActionsAndFeedbacks() {
		this.setActionDefinitions(getActionDefinitions(this.client))
		this.setFeedbackDefinitions(getFeedbackDefinitions(this.store))
	}

	defineVariablesAndPresets() {
		const count = labelsToPoll(this.config)
		const variables = getVariableDefinitions(this.config)
		this.setVariableDefinitions(variables)
		this.setVariableValues({ ...blankValues(variables), ...this.store.values })
		this.setPresetDefinitions(getPresetDefinitions(count))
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

	send(address, args = []) {
		if (!this.connection) return
		this.log('debug', `Sending ${address} ${JSON.stringify(args)}`)
		this.connection.send(address, args)
	}

	receive(message) {
		this.log('debug', `Received ${message.address} ${JSON.stringify(message.args)}`)
		try {
			this.router.dispatch(message)
		} catch (error) {
			this.log('error', `Could not handle ${message.address}: ${error.message}`)
		}
	}

	/** The wheels belong to the selected channel, so start over when it changes. */
	resetEncoders() {
		this.timers.cancel('wheels')
		this.wheels.clear()
		this.store.publish(blankEncoderValues())
		this.sync.refresh()
	}
}

module.exports = { EosModule }
