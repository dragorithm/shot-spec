// SPDX-License-Identifier: Apache-2.0
'use strict'

const { test } = require('node:test')
const assert = require('node:assert/strict')

const generate = require('../../src/tool/camera-movement.cjs')

/**
 * @typedef {Object} Animation
 * @property {string} type Transformation type.
 * @property {string} values Animation keyframes.
 * @property {string} dur Animation duration.
 * @property {string} keyTimes Animation timing.
 * @property {string} calcMode Interpolation mode.
 * @property {string} repeatCount Animation repeat count.
 */

/**
 * @typedef {[string, string]} ExpectedAnimation
 */

/**
 * @typedef {[ExpectedAnimation, ExpectedAnimation]} ExpectedShot
 */

/**
 * Expected camera and projection animations.
 *
 * The first entry describes the camera transformation.
 * The second entry describes the image transformation.
 *
 * @type {Record<string, ExpectedShot>}
 */
const CASES = {
    'push-in': [
        ['translate', '0 0;90 0;90 0'],
        ['scale', '0.45;1;1'],
    ],

    'pull-out': [
        ['translate', '90 0;0 0;0 0'],
        ['scale', '1;0.45;0.45'],
    ],

    'pan-right': [
        ['rotate', '0 118 182;20 118 182;20 118 182'],
        ['translate', '0 0;-74 0;-74 0'],
    ],

    'pan-left': [
        ['rotate', '0 118 182;-20 118 182;-20 118 182'],
        ['translate', '0 0;74 0;74 0'],
    ],

    'tilt-up': [
        ['rotate', '0 79 151;-10 79 151;-10 79 151'],
        ['translate', '0 0;0 40;0 40'],
    ],

    'tilt-down': [
        ['rotate', '0 79 151;10 79 151;10 79 151'],
        ['translate', '0 0;0 -40;0 -40'],
    ],

    'truck-right': [
        ['translate', '0 0;48 0;48 0'],
        ['translate', '0 0;-60 0;-60 0'],
    ],

    'truck-left': [
        ['translate', '0 0;-48 0;-48 0'],
        ['translate', '0 0;60 0;60 0'],
    ],

    'pedestal-up': [
        ['translate', '0 0;0 -30;0 -30'],
        ['translate', '0 0;0 35;0 35'],
    ],

    'pedestal-down': [
        ['translate', '0 0;0 30;0 30'],
        ['translate', '0 0;0 -35;0 -35'],
    ],

    'roll-clockwise': [
        ['rotate', '0 128 120;15 128 120;15 128 120'],
        ['rotate', '0 360 118;15 360 118;15 360 118'],
    ],

    'roll-counterclockwise': [
        ['rotate', '0 128 120;-15 128 120;-15 128 120'],
        ['rotate', '0 360 118;-15 360 118;-15 360 118'],
    ],
}

/**
 * Invalid movement identifiers.
 *
 * @type {string[]}
 */
const INVALID_NAMES = [
    '',
    ' ',
    'unknown',
    'push',
    'pull',
    'push in',
    'push_in',
    'PUSH-IN',
    'push-in ',
    'pan',
    'tilt',
    'truck',
    'pedestal',
    'roll',
    'roll-cw',
    'roll-ccw',
    'constructor',
    'toString',
    '__proto__',
]

/**
 * Invalid non-string inputs.
 *
 * @type {unknown[]}
 */
const INVALID_TYPES = [
    undefined,
    null,
    true,
    false,
    0,
    1,
    -1,
    NaN,
    Infinity,
    {},
    [],
    ['push-in'],
    Symbol('push-in'),
]

/**
 * Extract double-quoted attributes from an SVG element.
 *
 * @param {string} element SVG element markup.
 * @returns {Record<string, string>} Attribute dictionary.
 *
 * @example
 * attributes('<rect x="10" y="20"/>')
 * // { x: '10', y: '20' }
 */
const attributes = (element) => {
    const result = {}
    const pattern = /([\w:-]+)="([^"]*)"/g

    for (const [, name, value] of element.matchAll(pattern)) {
        result[name] = value
    }

    return result
}

/**
 * Extract animation descriptors from an SVG document.
 *
 * @param {string} svg SVG document.
 * @returns {Animation[]} Animation descriptors.
 *
 * @example
 * animations(generate('push-in'))
 */
const animations = (svg) => {
    const result = []
    const pattern = /<animateTransform\b[^>]*\/>/g

    for (const [element] of svg.matchAll(pattern)) {
        result.push(/** @type {Animation} */ (attributes(element)))
    }

    return result
}

/**
 * Validate the SVG document structure.
 *
 * @param {string} svg SVG document.
 * @returns {void}
 *
 * @example
 * assertStructure(generate('push-in'))
 */
const assertStructure = (svg) => {
    assert.equal(typeof svg, 'string')
    assert.ok(svg.length > 0)

    assert.match(svg, /^<svg\b/)
    assert.match(svg, /<\/svg>$/)

    assert.match(svg, /xmlns="http:\/\/www\.w3\.org\/2000\/svg"/)
    assert.match(svg, /viewBox="0 0 480 220"/)
    assert.match(svg, /width="480"/)
    assert.match(svg, /height="220"/)

    assert.match(svg, /<defs>/)
    assert.match(svg, /<\/defs>/)
    assert.match(svg, /<style>/)
    assert.match(svg, /<\/style>/)
    assert.match(svg, /<clipPath\b/)
    assert.match(svg, /<marker\b/)
    assert.match(svg, /<text\b/)
    assert.match(svg, /<tspan\b/)
}

/**
 * Validate generated SVG content.
 *
 * @param {string} svg SVG document.
 * @returns {void}
 *
 * @example
 * assertContent(generate('pan-right'))
 */
const assertContent = (svg) => {
    assert.doesNotMatch(svg, /\bundefined\b/)
    assert.doesNotMatch(svg, /\bnull\b/)
    assert.doesNotMatch(svg, /\bNaN\b/)
    assert.doesNotMatch(svg, /\bInfinity\b/)
    assert.doesNotMatch(svg, /\[object Object\]/)
    assert.doesNotMatch(svg, /\$\{[^}]*\}/)
}

/**
 * Validate SVG resource identifiers and references.
 *
 * Every referenced resource must exist.
 * Every resource identifier must be unique.
 *
 * @param {string} svg SVG document.
 * @param {string} type Camera movement identifier.
 * @returns {void}
 *
 * @example
 * assertResources(generate('tilt-up'), 'tilt-up')
 */
const assertResources = (svg, type) => {
    const identifiers = new Set()

    for (const [, id] of svg.matchAll(/\bid="([^"]+)"/g)) {
        assert.ok(!identifiers.has(id), `Duplicate resource identifier: ${id}`)

        assert.ok(
            id.startsWith(`${type}-`),
            `Unexpected resource identifier: ${id}`,
        )

        identifiers.add(id)
    }

    assert.ok(identifiers.has(`${type}-dim`))
    assert.ok(identifiers.has(`${type}-arrow`))
    assert.ok(identifiers.has(`${type}-world`))
    assert.ok(identifiers.has(`${type}-image`))

    for (const [, id] of svg.matchAll(/url\(#([^)]+)\)/g)) {
        assert.ok(identifiers.has(id), `Missing resource identifier: ${id}`)
    }
}

/**
 * Validate animation timing and interpolation.
 *
 * @param {Animation} animation Animation descriptor.
 * @returns {void}
 *
 * @example
 * assertTiming(animations(generate('push-in'))[0])
 */
const assertTiming = (animation) => {
    assert.equal(animation.dur, '6s')
    assert.equal(animation.keyTimes, '0;0.75;1')
    assert.equal(animation.calcMode, 'spline')
    assert.equal(animation.repeatCount, 'indefinite')
}

/**
 * Validate animation keyframes and transformation arguments.
 *
 * @param {Animation} animation Animation descriptor.
 * @returns {void}
 *
 * @example
 * assertKeyframes(animations(generate('pan-left'))[0])
 */
const assertKeyframes = (animation) => {
    const arity = {
        translate: 2,
        rotate: 3,
        scale: 1,
    }

    const { type, values } = animation

    assert.ok(Object.hasOwn(arity, type), `Unsupported transformation: ${type}`)

    const frames = values.split(';')

    assert.equal(frames.length, 3)
    assert.notEqual(frames[0], frames[1])
    assert.equal(frames[1], frames[2])

    for (const frame of frames) {
        const args = frame.trim().split(/\s+/)

        assert.equal(
            args.length,
            arity[type],
            `Invalid argument count: ${frame}`,
        )

        for (const arg of args) {
            assert.ok(
                arg !== '' && Number.isFinite(Number(arg)),
                `Invalid numeric argument: ${arg}`,
            )
        }
    }
}

/**
 * Validate a single animation against its expected values.
 *
 * @param {Animation} actual Generated animation.
 * @param {ExpectedAnimation} expected Expected transformation.
 * @returns {void}
 *
 * @example
 * assertAnimation(
 *     animations(generate('push-in'))[0],
 *     ['translate', '0 0;90 0;90 0']
 * )
 */
const assertAnimation = (actual, expected) => {
    const [type, values] = expected

    assert.equal(actual.type, type)
    assert.equal(actual.values, values)

    assertTiming(actual)
    assertKeyframes(actual)
}

/**
 * Validate a complete camera movement.
 *
 * @param {string} type Camera movement identifier.
 * @param {ExpectedShot} expected Expected camera and image animations.
 * @returns {void}
 *
 * @example
 * assertShot('push-in', CASES['push-in'])
 */
const assertShot = (type, expected) => {
    const svg = generate(type)

    assertStructure(svg)
    assertContent(svg)
    assertResources(svg, type)

    const actual = animations(svg)

    assert.equal(actual.length, 2)

    assertAnimation(actual[0], expected[0])
    assertAnimation(actual[1], expected[1])
}

/**
 * Validate deterministic output.
 *
 * Repeated calls with the same input must produce identical SVG.
 *
 * @param {string} type Camera movement identifier.
 * @returns {void}
 *
 * @example
 * assertDeterminism('push-in')
 */
const assertDeterminism = (type) => {
    const first = generate(type)
    const second = generate(type)
    const third = generate(type)

    assert.equal(first, second)
    assert.equal(second, third)
}

/**
 * Validate independence between different camera movements.
 *
 * @returns {void}
 *
 * @example
 * assertIndependence()
 */
const assertIndependence = () => {
    const original = generate('push-in')

    for (const type of Object.keys(CASES)) {
        generate(type)
    }

    assert.equal(generate('push-in'), original)
}

/**
 * Validate that different movements produce distinct documents.
 *
 * @returns {void}
 *
 * @example
 * assertUniqueness()
 */
const assertUniqueness = () => {
    const documents = new Set()

    for (const type of Object.keys(CASES)) {
        documents.add(generate(type))
    }

    assert.equal(documents.size, Object.keys(CASES).length)
}

/**
 * Validate rejection of unsupported movement identifiers.
 *
 * @returns {void}
 *
 * @example
 * assertInvalidNames()
 */
const assertInvalidNames = () => {
    for (const type of INVALID_NAMES) {
        assert.throws(
            generate.bind(null, type),
            RangeError,
            `Expected RangeError for: ${type}`,
        )
    }
}

/**
 * Validate rejection of non-string inputs.
 *
 * @returns {void}
 *
 * @example
 * assertInvalidTypes()
 */
const assertInvalidTypes = () => {
    for (const value of INVALID_TYPES) {
        assert.throws(
            generate.bind(null, value),
            TypeError,
            `Expected TypeError for: ${String(value)}`,
        )
    }
}

/**
 * Validate the public function signature.
 *
 * @returns {void}
 *
 * @example
 * assertSignature()
 */
const assertSignature = () => {
    assert.equal(typeof generate, 'function')
    assert.equal(generate.length, 1)
}

/**
 * Validate the number of supported movement test cases.
 *
 * @returns {void}
 *
 * @example
 * assertCaseCount()
 */
const assertCaseCount = () => {
    assert.equal(Object.keys(CASES).length, 12)
}

test('generate has the expected signature', assertSignature)

test('exactly twelve movement cases are defined', assertCaseCount)

test('different movements produce distinct SVG documents', assertUniqueness)

test('generation is independent of previous calls', assertIndependence)

test('unsupported movement names throw RangeError', assertInvalidNames)

test('non-string inputs throw TypeError', assertInvalidTypes)

for (const [type, expected] of Object.entries(CASES)) {
    test(
        `generate("${type}") produces the expected animation`,
        assertShot.bind(null, type, expected),
    )

    test(
        `generate("${type}") produces deterministic output`,
        assertDeterminism.bind(null, type),
    )
}
