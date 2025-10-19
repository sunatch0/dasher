'use strict'

var dashButton = require('node-dash-button');
var request = require('request')
const execFile = require('child_process').execFile;
process.title = "dasher"

function doLog(message) {
  console.log('[' + (new Date().toISOString()) + '] ' + message);
}

function DasherButton(button) {
  var options = {headers: button.headers, body: button.body, json: button.json, formData: button.formData}
  var debug = button.debug || false;
  this.dashButton = dashButton(button.address, button.interface, button.timeout, button.protocol)
  var buttonList = {};

  this.dashButton.on("detected", function() {
      
    if(!buttonList.hasOwnProperty(button.address)){
        buttonList[button.address] = 1;
    } else {
        buttonList[button.address]++;
    }
    doLog(button.name + " pressed. Count: " +  buttonList[button.address]);    
    if (debug){
      doLog("Debug mode, skipping request.");
      console.log(button);
    } else if (typeof button.cmd !== 'undefined' && button.cmd != "") {
      doCommand(button.cmd, button.name)
    } else {
      doRequest(button.url, button.method, options)
    }
  })

  doLog(button.name + " added.")
}

function doCommand(command, name, callback) {
  execFile(command, [name], function(error, stdout, stderr) {
    if (error) {
      // Strip trailing new lines
      var errorOutput = (stderr || error.message || '').replace(/\s+$/g, "");
      doLog(`There was an error: ${errorOutput}`);
    }

    if (stdout && stdout !== "") {
      // Strip trailing new lines
      var standardOutput = stdout.replace(/\s+$/g, "");
      doLog(`Command output: ${standardOutput}`);
    }

    if (typeof callback === 'function') {
      callback(error, stdout, stderr)
    }
  });
}

function doRequest(requestUrl, method, options, callback) {
  options = options || {}
  var query = options.query || {}
  var headers = options.headers || {}
  var hasJson = options.json === true || (options.json === undefined && options.body && typeof options.body === 'object')

  var reqOpts = {
    uri: requestUrl,
    method: (method || 'GET').toUpperCase(),
    qs: query,
    body: options.body,
    json: hasJson,
    headers: headers,
    formData: options.formData
  }

  request(reqOpts, function onResponse(error, response, body) {
    if (error) {
      doLog("there was an error");
      console.log(error);
    } else {
      var statusCode = response && response.statusCode
      if (statusCode === 401) {
        doLog("Not authenticated");
      }
      if (!statusCode || statusCode < 200 || statusCode > 299) {
        doLog("Unsuccessful status code" + (statusCode ? ": " + statusCode : ""));
      }
    }

    if (callback) {
      callback(error, response, body)
    }
  })
}

module.exports = DasherButton
