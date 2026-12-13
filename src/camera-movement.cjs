// SPDX-License-Identifier: Apache-2.0
const fs = require('node:fs')
const path = require('node:path')

const cameraMovement = require('./tool/camera-movement.cjs')

const typeArray = [
    'push-in',
    'pull-out',
    'pan-right',
    'pan-left',
    'tilt-up',
    'tilt-down',
    'truck-right',
    'truck-left',
    'pedestal-up',
    'pedestal-down',
    'roll-clockwise',
    'roll-counterclockwise',
]

const rootPath = path.join(__dirname, '../static/camera-movement/')

for (let i = 0; i < typeArray.length; i++) {
    const type = typeArray[i]
    const id = i + 1
    const code = cameraMovement(type)
    fs.writeFileSync(path.join(rootPath, `${id}.${type}.svg`), code)
}
