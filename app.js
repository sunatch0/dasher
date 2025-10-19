'use strict'

var DasherButton = require('./lib/dasher')

var config
try {
  config = require('./config/config.json')
} catch (e) {
  console.error("Missing configuration file at config/config.json. Copy config/config.example.json and edit it.")
  process.exit(1)
}

if (!config || !Array.isArray(config.buttons)) {
  console.error("Invalid configuration: 'buttons' must be an array.")
  process.exit(1)
}

var buttons = []

for (var i = 0; i < config.buttons.length; i++) {
  var button = config.buttons[i]
  buttons.push(new DasherButton(button))
}
