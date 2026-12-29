import { punches } from './punches.js'

const vertex = `
attribute vec2 corner;
varying vec2 uv;
void main() {
  gl_Position = vec4(corner, 0., 1.);
  uv = vec2(corner.x, -corner.y) * .5 + .5;
}`

// The photographed bar and its die share UVs. A separate editable height
// field holds displaced metal, so the original cuts survive subsequent hits.
const fragment = `
precision highp float;
varying vec2 uv;
uniform sampler2D silver, die, strikes;
uniform vec2 light, texel;

float heightAt(vec2 p) {
  return texture2D(die, p).r * .65 + texture2D(strikes, p).r;
}

float panel(float x, float width) {
  float d = x / width;
  return 1. / (1. + d*d);
}

void main() {
  vec4 photo = texture2D(silver, uv);
  float dent = texture2D(strikes, uv).r - .502;
  vec2 dx = vec2(texel.x, 0.), dy = vec2(0., texel.y);
  float x = heightAt(uv-dx) - heightAt(uv+dx);
  float y = heightAt(uv-dy) - heightAt(uv+dy);
  vec3 n = normalize(vec3(x, y, .39));
  vec3 r = reflect(vec3(0.,0.,-1.), n);

  // A long softbox, a black flag and a narrow strip, reflected in the
  // brushed face. The brush direction stretches highlights along the grain.
  vec2 p = (uv - light) * vec2(1., .41);
  float u = p.x + p.y * .58 + r.x * .24 + r.y * .1;
  float v = p.y + r.y * .34;
  float roughness = .065 + .045 * photo.g;
  float softbox = panel(u, roughness) * panel(v, .46);
  float strip = panel(u-.23, .018) * panel(v+.12, .58);
  float flag = panel(u+.18, .12);
  float anisotropy = panel(r.y + p.y*1.5, .14) * panel(r.x + p.x, .68);
  float glint = .126*softbox + .059*strip + .047*anisotropy - .077*flag;
  float edge = 1. - n.z;
  vec3 key = normalize(vec3(light - uv - vec2(.35,.64), .47));
  float bevel = dot(n, key) - key.z;
  float relief = edge * (.26*bevel + .28*softbox + .18*strip);
  float cut = smoothstep(.11, .31, -dent);
  vec3 metal = mix(photo.rgb, photo.rgb * .26 + .128, cut);
  metal += vec3(.95, .985, 1.) * (glint + relief + .36*dent);
  float lip = smoothstep(.01, .16, abs(dent)) * (1.-cut);
  metal += lip * (.38*bevel + .35*panel(dot(n, key)-.9, .08));
  gl_FragColor = vec4(metal, photo.a);
}`

function createProgram(gl) {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const attr = gl.getAttribLocation(program, 'corner')
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(attr)
  gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0)
  return name => gl.getUniformLocation(program, name)
}

function texture(gl, uniform, unit, source) {
  gl.activeTexture(gl.TEXTURE0 + unit)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.uniform1i(uniform, unit)
  const target = gl.TEXTURE_2D
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(target, side, gl.CLAMP_TO_EDGE)
  for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(target, filter, gl.LINEAR)
  gl.texImage2D(target, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
}

const dies = punches.map(({ path }) => new Path2D(path))
export function imprint(ctx, id, x, y, size, heightMap = false) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size / 48, size / 48)
  if (heightMap) {
    const rim = ctx.createRadialGradient(0, 0, 0, 0, 0, 31)
    for (const [offset, grey] of [[0,94], [.73,104], [.81,91], [.87,177], [.92,149], [1,128]]) {
      rim.addColorStop(offset, `rgb(${grey},${grey},${grey})`)
    }
    ctx.fillStyle = rim
    ctx.beginPath()
    ctx.arc(0, 0, 31, 0, 2 * Math.PI)
    ctx.fill()
    ctx.strokeStyle = '#494949'
    ctx.lineWidth = 1.65
    ctx.stroke(dies[id])
    ctx.fillStyle = '#101010'
    ctx.fill(dies[id], 'evenodd')
  } else {
    // The static renderer is also used for the downloadable print.
    const wash = ctx.createLinearGradient(-7, -27, 8, 28)
    wash.addColorStop(0, '#11182466')
    wash.addColorStop(.22, '#27324422')
    wash.addColorStop(.93, '#ffffff33')
    wash.addColorStop(1, '#ffffffde')
    ctx.fillStyle = wash
    ctx.beginPath()
    ctx.arc(0, 0, 27, 0, 2 * Math.PI)
    ctx.fill()
    ctx.translate(.55, 1.2)
    ctx.fillStyle = '#ffffffea'
    ctx.fill(dies[id], 'evenodd')
    ctx.translate(-.55, -1.2)
    const cut = ctx.createLinearGradient(0, -22, 19, 27)
    cut.addColorStop(0, '#151b27')
    cut.addColorStop(.5, '#616974')
    cut.addColorStop(.76, '#232935')
    cut.addColorStop(1, '#454c59')
    ctx.fillStyle = cut
    ctx.fill(dies[id], 'evenodd')
  }
  ctx.restore()
}

export function silverSurface(button, strikes, onStrike) {
  const photo = button.querySelector('img')
  const canvas = button.querySelector('canvas')
  const flash = button.querySelector('.spark')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const field = document.createElement('canvas')
  field.width = 1724
  field.height = 496
  const depth = field.getContext('2d')
  depth.fillStyle = '#808080'
  depth.fillRect(0, 0, field.width, field.height)
  let gl, lamp, still, frame, timer, visible, ready, dirty = true
  let width = button.clientWidth, height = button.clientHeight
  let x = .32, y = .28, targetX = x, targetY = y, moved = -Infinity
  let last = 0, driftStart = 0

  function place(ctx, strike, relief) {
    imprint(ctx, strike.id, strike.x * field.width, strike.y * field.height, field.width * .072, relief)
  }
  for (const hit of strikes) place(depth, hit, true)

  function staticSurface() {
    if (!still) {
      still = field.cloneNode()
      still.ariaHidden = 'true'
      button.append(still)
      for (const hit of strikes) place(still.getContext('2d'), hit, false)
    }
    canvas.hidden = true
    still.hidden = false
  }

  function stop() {
    cancelAnimationFrame(frame)
    clearTimeout(timer)
    frame = timer = 0
  }
  function requestDraw() {
    if (!frame && visible && ready && !document.hidden && !reduced.matches) frame = requestAnimationFrame(render)
  }
  function render(now) {
    frame = 0
    const idle = now - moved > 1800
    if (idle) {
      if (!driftStart) driftStart = now
      const time = (now - driftStart) / 1000
      targetX = .5 - .42 * Math.cos(time * .7)
      targetY = .37 + .23 * Math.sin(time * .7)
    } else {
      driftStart = 0
    }
    const easing = 1 - Math.exp(-Math.min(now - last, 40) / (idle ? 300 : 75))
    last = now
    x += (targetX - x) * easing
    y += (targetY - y) * easing
    if (dirty) {
      gl.activeTexture(gl.TEXTURE2)
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, field)
      dirty = false
    }
    gl.uniform2f(lamp, x, y)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    if (canvas.hidden) canvas.hidden = false
    if (still && !still.hidden) still.hidden = true
    if (idle || Math.abs(targetX-x) + Math.abs(targetY-y) > .001) requestDraw()
    else timer = setTimeout(requestDraw, 1810 - (now - moved))
  }

  function resize() {
    if (!gl) return
    const w = Math.round(Math.min(width * Math.min(devicePixelRatio, 1.75), 1536))
    if (w && canvas.width !== w) {
      canvas.width = w
      canvas.height = Math.round(w * field.height / field.width)
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    requestDraw()
  }

  const die = new Image()
  let loading = false
  async function start() {
    stop()
    if (reduced.matches) return staticSurface()
    if (ready) return requestDraw()
    if (loading) return
    loading = true
    try {
      gl = canvas.getContext('webgl', { antialias: false, depth: false, premultipliedAlpha: false, powerPreference: 'low-power' })
      if (!gl) return staticSurface()
      die.src = '/img/die.webp'
      await Promise.all([photo.decode(), die.decode()])
      const uniform = createProgram(gl)
      texture(gl, uniform('silver'), 0, photo)
      texture(gl, uniform('die'), 1, die)
      texture(gl, uniform('strikes'), 2, field)
      gl.uniform2f(uniform('texel'), 1 / field.width, 1 / field.height)
      lamp = uniform('light')
      ready = true
      dirty = false
      resize()
    } catch {
      staticSurface()
    } finally {
      loading = false
    }
  }

  new ResizeObserver(([entry]) => {
    width = entry.contentRect.width
    height = entry.contentRect.height
    resize()
  }).observe(button)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) requestDraw()
    else stop()
  }).observe(button)
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : requestDraw())
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault()
    ready = false
    stop()
    staticSurface()
  })
  canvas.addEventListener('webglcontextrestored', start)
  reduced.addEventListener('change', start)
  button.addEventListener('pointermove', event => {
    if (!ready || reduced.matches) return
    targetX = event.offsetX / width
    targetY = event.offsetY / height
    moved = performance.now()
    clearTimeout(timer)
    requestDraw()
  })
  button.addEventListener('click', event => {
    if (!event.detail) return onStrike()
    onStrike(event.offsetX / width, event.offsetY / height)
  })
  start()

  return hit => {
    place(depth, hit, true)
    if (still) place(still.getContext('2d'), hit, false)
    dirty = true
    requestDraw()
    if (reduced.matches || !visible) return
    flash.style.left = hit.x * 100 + '%'
    flash.style.top = hit.y * 100 + '%'
    flash.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 270, easing: 'ease-out' })
    button.animate([{ scale: '1' }, { scale: '.985', offset: .18 }, { scale: '1.003', offset: .6 }, { scale: '1' }], { duration: 290 })
  }
}
