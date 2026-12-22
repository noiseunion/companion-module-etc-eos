const { runEntrypoint } = require('@companion-module/base')
const { EosModule } = require('./module')
const upgradeScripts = require('./upgrades')

runEntrypoint(EosModule, upgradeScripts)
