// SPDX-License-Identifier: Apache-2.0
'use strict'

/**
 * Mathematical symbols encoded as ASCII-safe escape sequences.
 */
const PI = '\u03c0'
const PLANE = '\u03a0'
const OUT_OF_PAGE = '\u2299'
const INTO_PAGE = '\u2297'
const MINUS = '\u2212'
const NORM = '\u2016'
const THETA = '\u03b8'
const PSI = '\u03c8'
const PHI = '\u03c6'
const RHO = '\u03c1'
const DELTA = '\u0394'
const PROPORTIONAL = '\u221d'
const IDENTICAL = '\u2261'
const DOT = '\u00b7'
const ANGLE = '\u2220'

/**
 * Animation configuration.
 */
const DURATION = '6s'
const KEY_TIMES = '0;0.75;1'
const KEY_SPLINES = '0.4 0 0.2 1;0 0 1 1'

/**
 * Mathematical text configuration.
 */
const SCRIPT_OFFSET = 3.2
const SCRIPT_SIZE = 7

/**
 * Conversion factor from degrees to radians.
 */
const DEG_TO_RAD = Math.PI / 180

/**
 * @typedef {[number, number]} Point
 */

/**
 * @typedef {1|-1} Direction
 */

/**
 * @typedef {'x'|'y'|'z'} Axis
 */

/**
 * @typedef {'start'|'middle'|'end'} TextAnchor
 */

/**
 * @typedef {'translate'|'rotate'|'scale'} TransformType
 */

/**
 * @typedef {[TransformType, string, string]} Motion
 */

/**
 * @typedef {Object} View
 * @property {number} x Horizontal camera origin.
 * @property {number} y Vertical camera origin.
 * @property {number} angle Optical axis angle in degrees.
 * @property {number} length Frustum edge length.
 * @property {number} half Half of the field of view in degrees.
 * @property {string} camera SVG camera geometry.
 */

/**
 * @typedef {Object} LinearEquation
 * @property {string} formula Camera position equation.
 * @property {string} measure Displacement equation.
 */

/**
 * @typedef {(id: string, dir: Direction) => string} Renderer
 */

/**
 * Side view geometry.
 *
 * @type {View}
 */
const SIDE = {
    x: 79,
    y: 151,
    angle: 0,
    length: 165,
    half: 14,
    camera: `
        <rect x="34" y="138" width="36" height="27" rx="4"/>
        <rect x="70" y="144.5" width="9" height="13" rx="1.5"/>
    `,
}

/**
 * Top view geometry.
 *
 * @type {View}
 */
const PLAN = {
    x: 118,
    y: 182,
    angle: -90,
    length: 95,
    half: 26,
    camera: `
        <rect x="108" y="182" width="20" height="16" rx="3"/>
        <rect x="113" y="174" width="10" height="8" rx="1.5"/>
    `,
}

/**
 * Rear camera geometry.
 */
const REAR = `
    <rect x="76" y="80" width="104" height="80" rx="10"/>
    <rect x="122" y="74" width="12" height="7" rx="2"/>

    <rect
        x="86"
        y="90"
        width="84"
        height="60"
        rx="4"
        fill="#eef1f5"
        stroke="#b9c0c8"
    />

    <line
        x1="90"
        y1="120"
        x2="166"
        y2="120"
        stroke="#c9d1da"
    />

    <circle cx="128" cy="120" r="2" fill="#b9c0c8"/>
`

/**
 * Subject geometry in the side view.
 */
const SUBJECT = `
    <g fill="#3b4252">
        <circle cx="196" cy="125" r="6.5"/>
        <rect x="189.5" y="132" width="13" height="40" rx="5"/>
    </g>
`

/**
 * Subject geometry relative to the projection anchor.
 */
const PORTRAIT = `
    <g fill="#3b4252">
        <circle cx="0" cy="-40" r="7"/>
        <rect x="-7" y="-33" width="14" height="33" rx="5"/>
    </g>
`

/**
 * Shared projection scene.
 */
const SCENE = `
    <line
        x1="180"
        y1="152"
        x2="540"
        y2="152"
        stroke="#dfe4ea"
    />

    <rect
        class="obj"
        x="296"
        y="132"
        width="10"
        height="20"
        rx="2"
    />

    <rect
        class="obj"
        x="414"
        y="128"
        width="10"
        height="24"
        rx="2"
    />

    <g fill="#3b4252">
        <circle cx="360" cy="120" r="6"/>
        <rect x="354" y="127" width="12" height="25" rx="4"/>
    </g>
`

/**
 * Shared SVG presentation styles.
 */
const STYLE = `
    .math {
        font-family:
            "Latin Modern Math",
            "STIX Two Math",
            "Times New Roman",
            serif;
        font-style: italic;
        font-size: 10.5px;
        fill: #4a5160;
    }

    .upright {
        font-style: normal;
    }

    .axis {
        stroke: #c6ccd4;
        stroke-width: 1;
        fill: none;
    }

    .cone {
        stroke: #ff7a59;
        stroke-width: 1.1;
        fill: #ff7a59;
        fill-opacity: 0.07;
    }

    .cam {
        fill: #4c566a;
    }

    .obj {
        fill: #9aa4b2;
    }

    .arc {
        stroke: #7aa7ff;
        stroke-width: 1.1;
        fill: none;
    }

    .ghost,
    .ghost * {
        fill: none;
        stroke: #c6ccd4;
        stroke-width: 1;
        stroke-dasharray: 4 3;
    }
`

/**
 * Round a numeric value to two decimal places.
 *
 * @param {number} value Numeric input.
 * @returns {number} Rounded value.
 *
 * @example
 * round(3.1415926)
 * // 3.14
 *
 * @example
 * round(12.999)
 * // 13
 */
const round = (value) => Math.round(value * 100) / 100

/**
 * Escape special characters in XML text content.
 *
 * @param {string} value Raw text content.
 * @returns {string} Escaped XML text.
 *
 * @example
 * escapeXml('a < b')
 * // 'a &lt; b'
 *
 * @example
 * escapeXml('a & b')
 * // 'a &amp; b'
 */
const escapeXml = (value) =>
    value
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')

/**
 * Render a mathematical expression as SVG text.
 *
 * Supported syntax:
 * - ~text~ for upright text.
 * - _x or _{text} for subscripts.
 * - ^x or ^{text} for superscripts.
 *
 * @param {number} x Horizontal position.
 * @param {number} y Baseline position.
 * @param {string} source Mathematical expression.
 * @param {TextAnchor} [anchor='start'] Text alignment.
 * @returns {string} SVG text markup.
 * @throws {SyntaxError} If the expression is malformed.
 *
 * @example
 * label(20, 26, 'p(t) = p_{0} + v t e_{x}')
 *
 * @example
 * label(120, 42, 'f(x) = x^2', 'middle')
 *
 * @example
 * label(100, 86, `${THETA} = 2 ~arctan~(d/2f)`)
 */
const label = (x, y, source, anchor = 'start') => {
    const tokens = /~|([_^])(?:\{([^{}]+)\}|([^~_^{}]))?|[^~_^]+/gu

    let upright = false
    let body = ''

    for (const [raw, operator, group, char] of source.matchAll(tokens)) {
        if (raw === '~') {
            upright = !upright
            continue
        }

        const value = operator ? (group ?? char) : raw

        if (!value) {
            throw new SyntaxError(`Invalid script: ${source}`)
        }

        const text = escapeXml(value)

        const dy =
            operator === '_'
                ? SCRIPT_OFFSET
                : operator === '^'
                  ? -SCRIPT_OFFSET
                  : 0

        const size = operator ? ` font-size="${SCRIPT_SIZE}"` : ''

        const style = upright ? ' class="upright"' : ''

        body += `<tspan y="${round(y + dy)}"${size}${style}>${text}</tspan>`
    }

    if (upright) {
        throw new SyntaxError(`Unclosed upright span: ${source}`)
    }

    return `<text class="math" x="${x}" y="${y}" text-anchor="${anchor}" xml:space="preserve">${body}</text>`
}

/**
 * Calculate a point on a circle in SVG coordinates.
 *
 * Zero degrees points right.
 * Positive angles rotate clockwise.
 *
 * @param {number} x Horizontal center.
 * @param {number} y Vertical center.
 * @param {number} radius Circle radius.
 * @param {number} degrees Angle in degrees.
 * @returns {Point} Calculated coordinates.
 *
 * @example
 * point(118, 182, 76, -90)
 * // [118, 106]
 *
 * @example
 * point(0, 0, 100, 90)
 * // [0, 100]
 */
const point = (x, y, radius, degrees) => {
    const angle = degrees * DEG_TO_RAD

    return [
        round(x + radius * Math.cos(angle)),
        round(y + radius * Math.sin(angle)),
    ]
}

/**
 * Create a directional circular arc.
 *
 * @param {string} id SVG resource identifier.
 * @param {number} x Horizontal center.
 * @param {number} y Vertical center.
 * @param {number} radius Arc radius.
 * @param {number} start Initial angle in degrees.
 * @param {number} delta Signed rotation angle in degrees.
 * @returns {string} SVG path markup.
 *
 * @example
 * arc('pan-right', 118, 182, 52, -90, 20)
 *
 * @example
 * arc('roll-counterclockwise', 128, 120, 92, 0, -15)
 */
const arc = (id, x, y, radius, start, delta) => {
    const from = point(x, y, radius, start)
    const to = point(x, y, radius, start + delta)

    const large = Math.abs(delta) > 180 ? 1 : 0
    const sweep = delta > 0 ? 1 : 0

    return `
        <path
            class="arc"
            d="M${from} A${radius},${radius} 0 ${large} ${sweep} ${to}"
            marker-end="url(#${id}-arrow)"
        />
    `
}

/**
 * Create a translation animation descriptor.
 *
 * @param {number} dx Horizontal displacement.
 * @param {number} dy Vertical displacement.
 * @param {boolean} [reverse=false] Reverse the animation.
 * @returns {Motion} Translation descriptor.
 *
 * @example
 * translate(90, 0)
 * // ['translate', '0 0', '90 0']
 *
 * @example
 * translate(90, 0, true)
 * // ['translate', '90 0', '0 0']
 */
const translate = (dx, dy, reverse = false) => {
    const end = `${dx} ${dy}`

    return reverse ? ['translate', end, '0 0'] : ['translate', '0 0', end]
}

/**
 * Create a rotation animation descriptor.
 *
 * @param {number} x Horizontal rotation center.
 * @param {number} y Vertical rotation center.
 * @param {number} angle Rotation angle in degrees.
 * @returns {Motion} Rotation descriptor.
 *
 * @example
 * rotate(128, 120, 15)
 * // ['rotate', '0 128 120', '15 128 120']
 *
 * @example
 * rotate(118, 182, -20)
 * // ['rotate', '0 118 182', '-20 118 182']
 */
const rotate = (x, y, angle) => ['rotate', `0 ${x} ${y}`, `${angle} ${x} ${y}`]

/**
 * Create a uniform scaling animation descriptor.
 *
 * @param {number} from Initial scale factor.
 * @param {number} to Final scale factor.
 * @returns {Motion} Scaling descriptor.
 *
 * @example
 * scale(0.45, 1)
 * // ['scale', '0.45', '1']
 *
 * @example
 * scale(1, 0.45)
 * // ['scale', '1', '0.45']
 */
const scale = (from, to) => ['scale', String(from), String(to)]

/**
 * Render an animated shape and its initial reference outline.
 *
 * Each cycle contains 4.5 seconds of motion and 1.5 seconds of rest.
 *
 * @param {string} shape SVG geometry.
 * @param {Motion} motion Animation descriptor.
 * @param {string} [guide=''] Additional reference geometry.
 * @returns {string} Animated SVG groups.
 *
 * @example
 * moving(SCENE, translate(-74, 0))
 *
 * @example
 * moving(REAR, rotate(128, 120, 15))
 *
 * @example
 * moving(PORTRAIT, scale(0.45, 1))
 */
const moving = (shape, [type, from, to], guide = '') => {
    const initial = `${type}(${from})`

    return `
        <g class="ghost" transform="${initial}">
            ${shape}
            ${guide}
        </g>

        <g transform="${initial}">
            <animateTransform
                attributeName="transform"
                type="${type}"
                values="${from};${to};${to}"
                keyTimes="${KEY_TIMES}"
                calcMode="spline"
                keySplines="${KEY_SPLINES}"
                dur="${DURATION}"
                repeatCount="indefinite"
            />
            ${shape}
        </g>
    `
}

/**
 * Create a dimension line with arrowheads at both ends.
 *
 * @param {string} id SVG resource identifier.
 * @param {number} x1 Starting horizontal coordinate.
 * @param {number} y1 Starting vertical coordinate.
 * @param {number} x2 Ending horizontal coordinate.
 * @param {number} y2 Ending vertical coordinate.
 * @returns {string} SVG line markup.
 *
 * @example
 * dimension('push-in', 79, 186, 169, 186)
 *
 * @example
 * dimension('pedestal-up', 98, 196, 98, 80)
 */
const dimension = (id, x1, y1, x2, y2) => {
    const marker = `url(#${id}-dim)`

    return `
        <line
            class="axis"
            x1="${x1}"
            y1="${y1}"
            x2="${x2}"
            y2="${y2}"
            marker-start="${marker}"
            marker-end="${marker}"
        />
    `
}

/**
 * Render reference objects at the specified coordinates.
 *
 * @param {Point[]} points Reference object coordinates.
 * @returns {string} SVG circle markup.
 *
 * @example
 * dots([[88, 106], [118, 106], [148, 106]])
 *
 * @example
 * dots([])
 * // ''
 */
const dots = (points) => {
    let result = ''

    for (const [x, y] of points) {
        result += `
            <circle
                class="obj"
                cx="${round(x)}"
                cy="${round(y)}"
                r="3.5"
            />
        `
    }

    return result
}

/**
 * Render coordinate axes for a camera view.
 *
 * @param {string} id SVG resource identifier.
 * @param {View} view Camera view configuration.
 * @returns {string} SVG coordinate axes.
 *
 * @example
 * axes('push-in', SIDE)
 *
 * @example
 * axes('pan-right', PLAN)
 */
const axes = (id, view) => {
    const arrow = `marker-end="url(#${id}-arrow)"`

    if (view.angle === 0) {
        return `
            <path class="axis" d="M34 200H240" ${arrow}/>
            ${label(246, 204, 'x')}

            <path class="axis" d="M34 200V62" ${arrow}/>
            ${label(34, 54, 'y', 'middle')}
        `
    }

    return `
        <path class="axis" d="M40 196V178" ${arrow}/>
        ${label(40, 174, 'x', 'middle')}

        <path class="axis" d="M40 196H58" ${arrow}/>
        ${label(63, 200, 'z')}
    `
}

/**
 * Render the camera frustum and optical axis.
 *
 * @param {View} view Camera view configuration.
 * @param {Motion} motion Camera animation descriptor.
 * @returns {string} Animated camera geometry.
 *
 * @example
 * camera(SIDE, translate(90, 0))
 *
 * @example
 * camera(PLAN, rotate(118, 182, 20))
 */
const camera = (view, motion) => {
    const { x, y, angle, length, half } = view

    const a = point(x, y, length, angle - half)
    const b = point(x, y, length, angle + half)

    const centerX = round((a[0] + b[0]) / 2)
    const centerY = round((a[1] + b[1]) / 2)

    const shape = `
        <polygon
            class="cone"
            points="${x},${y} ${a} ${b}"
        />

        <g class="cam">
            ${view.camera}
        </g>
    `

    const guide = `
        <line
            x1="${x}"
            y1="${y}"
            x2="${centerX}"
            y2="${centerY}"
        />
    `

    return moving(shape, motion, guide)
}

/**
 * Render the world panel.
 *
 * The panel contains the camera, frustum, coordinate axes,
 * reference objects and movement annotations.
 *
 * @param {string} id SVG resource identifier.
 * @param {View} view Camera view configuration.
 * @param {Motion} motion Camera animation descriptor.
 * @param {string} [extra=''] Additional SVG annotations.
 * @param {Point[]} [marks=[]] Reference object coordinates.
 * @param {boolean} [ground=true] Enable the ground line.
 * @returns {string} World panel markup.
 *
 * @example
 * world('push-in', SIDE, translate(90, 0))
 *
 * @example
 * world(
 *     'pan-right',
 *     PLAN,
 *     rotate(118, 182, 20),
 *     '',
 *     [[88, 106], [118, 106], [148, 106]]
 * )
 */
const world = (id, view, motion, extra = '', marks = [], ground = true) => {
    const side = view.angle === 0

    const plane = side
        ? label(44, 76, `${PI}_{xy},  ${OUT_OF_PAGE}z`)
        : label(34, 74, `${PI}_{xz},  ${OUT_OF_PAGE}y`)

    const floor =
        side && ground ? '<path d="M24 172H246" stroke="#eaedf1"/>' : ''

    return `
        ${plane}

        <g clip-path="url(#${id}-world)">
            ${floor}
            ${dots(marks)}
            ${camera(view, motion)}
            ${extra}
            ${side ? SUBJECT : ''}
        </g>

        ${axes(id, view)}
    `
}

/**
 * Create shared SVG resource definitions.
 *
 * @param {string} id Unique SVG resource prefix.
 * @returns {string} SVG definitions.
 *
 * @example
 * definitions('push-in')
 *
 * @example
 * definitions('roll-clockwise')
 */
const definitions = (id) => `
    <defs>
        <style>${STYLE}</style>

        <marker
            id="${id}-dim"
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
        >
            <path
                d="M0 0L10 5L0 10Z"
                fill="#c6ccd4"
            />
        </marker>

        <marker
            id="${id}-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto"
        >
            <path
                d="M0 0L10 5L0 10Z"
                fill="#a8b0bc"
            />
        </marker>

        <clipPath id="${id}-world">
            <rect
                x="24"
                y="58"
                width="222"
                height="142"
            />
        </clipPath>

        <clipPath id="${id}-image">
            <rect
                x="264"
                y="64"
                width="192"
                height="108"
                rx="6"
            />
        </clipPath>
    </defs>
`

/**
 * Render the image projection panel.
 *
 * @param {string} id SVG resource identifier.
 * @param {string} image Projection geometry.
 * @param {string} note Projection equation.
 * @returns {string} Projection panel markup.
 *
 * @example
 * projection(
 *     'pan-right',
 *     moving(SCENE, translate(-74, 0)),
 *     `${DELTA}u = ${MINUS} f ~tan~ ${PSI}(t)`
 * )
 */
const projection = (id, image, note) => `
    ${label(264, 54, PLANE)}

    <rect
        x="264"
        y="64"
        width="192"
        height="108"
        rx="6"
        fill="#eef1f5"
        stroke="#d5dae0"
    />

    <g clip-path="url(#${id}-image)">
        ${image}
    </g>

    ${label(264, 188, note)}
`

/**
 * Assemble a complete SVG document.
 *
 * @param {string} id Unique SVG resource prefix.
 * @param {string} formula Camera movement equation.
 * @param {string} fixed Constant camera parameters.
 * @param {string} left World panel markup.
 * @param {string} image Projection panel markup.
 * @param {string} note Projection equation.
 * @returns {string} Complete SVG document.
 *
 * @example
 * page(
 *     'demo',
 *     'p(t) = p_{0}',
 *     'f = f_{0}',
 *     SUBJECT,
 *     SCENE,
 *     's(t) = 1'
 * )
 */
const page = (id, formula, fixed, left, image, note) =>
    `
<svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 480 220"
    width="480"
    height="220"
>
    ${definitions(id)}

    <rect
        width="480"
        height="220"
        rx="10"
        fill="#fbfbfc"
    />

    ${label(20, 26, formula)}
    ${label(20, 42, fixed)}

    ${left}

    ${projection(id, image, note)}
</svg>
`.trim()

/**
 * Shared field of view annotation.
 */
const FOV = label(100, 86, `${THETA} = 2 ~arctan~(d/2f)`)

/**
 * Constant rotation and focal length equation.
 */
const FIXED = 'R(t) = R_{0},  f = f_{0}'

/**
 * Build position and displacement equations for linear motion.
 *
 * @param {Axis} axis Movement axis.
 * @param {Direction} dir Movement direction.
 * @returns {LinearEquation} Position and displacement equations.
 *
 * @example
 * linear('x', 1)
 *
 * @example
 * linear('z', -1)
 */
const linear = (axis, dir) => {
    const sign = dir > 0 ? '+' : MINUS
    const prefix = dir > 0 ? '' : MINUS

    const distance = `${prefix}~${NORM}~v~${NORM}~t`

    return {
        formula: `p(t) = p_{0} ${sign} v t e_{${axis}},  v ~> 0~`,
        measure: `${DELTA}${axis} = ${distance}`,
    }
}

/**
 * Build an equation for angular camera motion.
 *
 * @param {string} symbol Angular variable.
 * @param {Direction} dir Rotation direction.
 * @returns {string} Angular motion equation.
 *
 * @example
 * angular(PSI, 1)
 *
 * @example
 * angular(PHI, -1)
 *
 * @example
 * angular(RHO, 1)
 */
const angular = (symbol, dir) => {
    const sign = dir > 0 ? '+' : MINUS

    return `${symbol}(t) = ${symbol}_{0} ${sign} k t,  k ~> 0~`
}

/**
 * Render camera translation along the local x axis.
 *
 * Positive motion moves the camera toward the subject.
 * Negative motion moves the camera away from the subject.
 *
 * @param {string} id SVG resource identifier.
 * @param {Direction} dir Positive for push in, negative for pull out.
 * @returns {string} Complete SVG document.
 *
 * @example
 * push('push-in', 1)
 *
 * @example
 * push('pull-out', -1)
 */
const push = (id, dir) => {
    const { formula, measure } = linear('x', dir)

    const extra = [
        FOV,
        dimension(id, 79, 186, 169, 186),
        label(124, 182, measure, 'middle'),
    ].join('\n')

    const left = world(id, SIDE, translate(90, 0, dir < 0), extra)

    const motion = dir > 0 ? scale(0.45, 1) : scale(1, 0.45)

    const image = `
        <g transform="translate(360 168)">
            ${moving(PORTRAIT, motion)}
        </g>
    `

    const note = `s(t) ${PROPORTIONAL} |x_{s} ${MINUS} p_{x}(t)|^{${MINUS}1}`

    return page(id, formula, FIXED, left, image, note)
}

/**
 * Render horizontal camera rotation.
 *
 * Increasing yaw turns the camera right.
 * Decreasing yaw turns the camera left.
 *
 * @param {string} id SVG resource identifier.
 * @param {Direction} dir Positive for right, negative for left.
 * @returns {string} Complete SVG document.
 *
 * @example
 * pan('pan-right', 1)
 *
 * @example
 * pan('pan-left', -1)
 */
const pan = (id, dir) => {
    const { x, y } = PLAN

    const angle = 20 * dir

    /** @type {Point[]} */
    const marks = []

    for (const offset of [-20, 0, 20]) {
        marks.push(point(x, y, 76, PLAN.angle + offset))
    }

    const fixed = `p(t) ${IDENTICAL} p_{0},  f = f_{0}`

    const extra = [
        arc(id, x, y, 52, PLAN.angle, angle),
        label(x + (dir > 0 ? 22 : -30), 141, PSI),
    ].join('\n')

    const left = world(id, PLAN, rotate(x, y, angle), extra, marks)

    const image = moving(SCENE, translate(-74 * dir, 0))

    const note = `${DELTA}u = ${MINUS} f ~tan~ ${PSI}(t)`

    return page(id, angular(PSI, dir), fixed, left, image, note)
}

/**
 * Render vertical camera rotation.
 *
 * Increasing pitch turns the camera upward.
 * Decreasing pitch turns the camera downward.
 *
 * @param {string} id SVG resource identifier.
 * @param {Direction} dir Positive for up, negative for down.
 * @returns {string} Complete SVG document.
 *
 * @example
 * tilt('tilt-up', 1)
 *
 * @example
 * tilt('tilt-down', -1)
 */
const tilt = (id, dir) => {
    const { x, y } = SIDE

    // Positive pitch requires negative SVG rotation.
    const angle = -10 * dir

    const fixed = [
        `p(t) ${IDENTICAL} p_{0}`,
        `${PSI} = ${PSI}_{0}`,
        'f = f_{0}',
    ].join(',  ')

    const extra = [
        arc(id, x, y, 90, SIDE.angle, angle),
        label(176, dir > 0 ? 141 : 165, PHI),
        label(150, dir > 0 ? 166 : 144, `${PHI}_{0}`),
        FOV,
    ].join('\n')

    const left = world(id, SIDE, rotate(x, y, angle), extra)

    const image = moving(SCENE, translate(0, 40 * dir))

    const note = `${DELTA}v = ${MINUS} f ~tan~ ${PHI}(t)`

    return page(id, angular(PHI, dir), fixed, left, image, note)
}

/**
 * Render camera translation along the local z axis.
 *
 * Positive motion moves the camera right.
 * Negative motion moves the camera left.
 *
 * @param {string} id SVG resource identifier.
 * @param {Direction} dir Positive for right, negative for left.
 * @returns {string} Complete SVG document.
 *
 * @example
 * truck('truck-right', 1)
 *
 * @example
 * truck('truck-left', -1)
 */
const truck = (id, dir) => {
    const { formula, measure } = linear('z', dir)

    /** @type {Point[]} */
    const marks = [
        [88, 106],
        [118, 106],
        [148, 106],
    ]

    const extra = label(118, 86, 'z_{0}', 'middle')

    const left = [
        world(id, PLAN, translate(48 * dir, 0), extra, marks),
        dimension(id, 70, 206, 166, 206),
        label(118, 217, measure, 'middle'),
    ].join('\n')

    const image = moving(SCENE, translate(-60 * dir, 0))

    const note = `${DELTA}u = ${MINUS} (f/x_{s})${DOT}${DELTA}z`

    return page(id, formula, FIXED, left, image, note)
}

/**
 * Render camera translation along the local y axis.
 *
 * Positive motion moves the camera upward.
 * Negative motion moves the camera downward.
 *
 * @param {string} id SVG resource identifier.
 * @param {Direction} dir Positive for up, negative for down.
 * @returns {string} Complete SVG document.
 *
 * @example
 * pedestal('pedestal-up', 1)
 *
 * @example
 * pedestal('pedestal-down', -1)
 */
const pedestal = (id, dir) => {
    const { formula, measure } = linear('y', dir)

    const extra = [
        label(150, 140, 'y_{0}'),
        dimension(id, 98, 196, 98, 80),
        label(104, 180, measure),
    ].join('\n')

    const left = world(id, SIDE, translate(0, -30 * dir), extra, [], false)

    const image = moving(SCENE, translate(0, 35 * dir))

    const note = `${DELTA}v = ${MINUS} (f/x_{s})${DOT}${DELTA}y`

    return page(id, formula, FIXED, left, image, note)
}

/**
 * Render camera rotation around the optical axis.
 *
 * Positive roll produces clockwise image rotation.
 * Negative roll produces counterclockwise image rotation.
 *
 * @param {string} id SVG resource identifier.
 * @param {Direction} dir Signed rotation direction.
 * @returns {string} Complete SVG document.
 *
 * @example
 * roll('roll-clockwise', 1)
 *
 * @example
 * roll('roll-counterclockwise', -1)
 */
const roll = (id, dir) => {
    const angle = 15 * dir

    const fixed = [
        `p ${IDENTICAL} p_{0}`,
        `${PSI} = ${PSI}_{0}`,
        `${PHI} = ${PHI}_{0}`,
        'f = f_{0}',
    ].join(',  ')

    const shape = `<g class="cam">${REAR}</g>`

    const left = [
        label(34, 74, `${PI}_{yz},  ${INTO_PAGE}x`),
        label(188, 88, `${RHO}_{0}`),
        arc(id, 128, 120, 92, 0, angle),
        label(226, dir > 0 ? 150 : 100, RHO),
        moving(shape, rotate(128, 120, angle)),
    ].join('\n')

    const image = moving(SCENE, rotate(360, 118, angle))

    const note = `${ANGLE}${PLANE} = ${RHO}(t)`

    return page(id, angular(RHO, dir), fixed, left, image, note)
}

/**
 * Camera movement registry.
 *
 * Movement identifiers follow the English names in the documentation.
 * Spaces are replaced with hyphens.
 *
 * Each entry contains a renderer and its movement direction.
 *
 * Coordinate conventions:
 * - Positive x points forward.
 * - Positive y points upward.
 * - Positive z points right.
 * - Positive yaw turns right.
 * - Positive pitch turns upward.
 * - Positive roll produces clockwise image rotation.
 *
 * @satisfies {Record<string, [Renderer, Direction]>}
 */
const SHOTS = {
    'push-in': [push, 1],
    'pull-out': [push, -1],
    'pan-right': [pan, 1],
    'pan-left': [pan, -1],
    'tilt-up': [tilt, 1],
    'tilt-down': [tilt, -1],
    'truck-right': [truck, 1],
    'truck-left': [truck, -1],
    'pedestal-up': [pedestal, 1],
    'pedestal-down': [pedestal, -1],
    'roll-clockwise': [roll, 1],
    'roll-counterclockwise': [roll, -1],
}

/**
 * Supported camera movement identifiers.
 *
 * @typedef {keyof typeof SHOTS} ShotType
 */

/**
 * Generate an animated SVG for a camera movement.
 *
 * This function is deterministic and performs no I/O.
 * Repeated calls with the same input produce identical output.
 *
 * @param {ShotType} type Camera movement identifier.
 * @returns {string} Complete SVG document.
 * @throws {TypeError} If the input is not a string.
 * @throws {RangeError} If the movement type is unsupported.
 *
 * @example
 * generate('push-in')
 *
 * @example
 * generate('pull-out')
 *
 * @example
 * generate('pan-right')
 *
 * @example
 * generate('pan-left')
 *
 * @example
 * generate('tilt-up')
 *
 * @example
 * generate('tilt-down')
 *
 * @example
 * generate('truck-right')
 *
 * @example
 * generate('truck-left')
 *
 * @example
 * generate('pedestal-up')
 *
 * @example
 * generate('pedestal-down')
 *
 * @example
 * generate('roll-clockwise')
 *
 * @example
 * generate('roll-counterclockwise')
 */
const generate = (type) => {
    if (typeof type !== 'string') {
        throw new TypeError('Expected a camera movement identifier')
    }

    if (!Object.hasOwn(SHOTS, type)) {
        throw new RangeError(`Unknown camera movement: ${type}`)
    }

    const [render, direction] = SHOTS[type]

    return render(type, direction)
}

module.exports = generate
