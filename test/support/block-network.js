const net = require('node:net')

function blocked() {
	throw new Error('Tests must not use the network. Use MockConsole or MockSocket instead.')
}

net.Socket.prototype.connect = blocked
net.Server.prototype.listen = blocked
