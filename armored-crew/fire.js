// The game's burning menu logo. Built by tools/fire.py from the game's own shader: change that, not this file.
// The still logo stays under the canvas, so without WebGL, with reduced motion or on a slow phone the page is just the still logo.
(() => {
  const logo = document.querySelector("h1 img"), box = logo.parentNode, still = matchMedia("(prefers-reduced-motion:reduce)");
  if (still.matches || (navigator.connection && navigator.connection.saveData)) return;
  const FRAG = `precision highp float;
varying vec2 uv;
uniform sampler2D _Base, _Burn, _Noise;
uniform float _T, _Amount;
const float PERIOD = 20.0;
uniform vec4 _Logo; uniform vec2 _Px;
const vec2 SZ = vec2(640.0, 229.0);
const vec3 PAD = vec3(0.10, 0.60, 0.20);
vec3 burnAt(vec2 q) {
  vec2 u = (q + PAD.xy) / vec2(1.0 + 2.0 * PAD.x, 1.0 + PAD.y + PAD.z);
  float inR = step(0.0, u.x) * step(u.x, 1.0) * step(0.0, u.y) * step(u.y, 1.0);
  return texture2D(_Burn, clamp(u, 0.0, 1.0)).rgb * vec3(1.0, inR, inR) * vec3(inR, 1.0, 1.0);
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float sparks(vec2 p, float t, float cell, float speed, float seed) {
  vec2 g = vec2(p.x / cell, (p.y + t * speed) / cell);
  vec2 id = floor(g); vec2 f = fract(g); id.y = mod(id.y, 512.0);
  float r0 = hash(id + seed), r1 = hash(id + seed + 7.3), r2 = hash(id + seed + 19.1);
  if (r0 > 0.22) return 0.0;
  vec2 c = vec2(0.3 + 0.4 * r1 + 0.10 * sin(t * (1.5 + 2.0 * r2) + r0 * 40.0), 0.25 + 0.5 * r2);
  vec2 d = (f - c) * cell; d.y *= 0.6;
  float rad = 0.8 + 1.1 * r1 * r1;
  float tw = 0.55 + 0.45 * sin(t * (7.0 + 9.0 * r1) + r2 * 30.0);
  return exp(-dot(d, d) / (rad * rad)) * tw;
}
void main() {
  vec2 fragPx = uv * _Px;
  vec2 q = (fragPx - _Logo.xy) / _Logo.zw;
  vec2 p = q * SZ;
  float t = _T;
  vec3 m = burnAt(q); vec4 logo = texture2D(_Base, clamp(q, 0.0, 1.0)) * step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0); m.r = dot(logo.rgb, vec3(0.299, 0.587, 0.114));
  float tc = max(0.0, mod(t, PERIOD) - 2.0);
  float n0 = texture2D(_Noise, p / 300.0 + vec2(0.13, 0.31)).r;
  float dist = length((q - vec2(0.5, 0.36)) * vec2(1.0, 0.42));
  float ig = smoothstep(0.0, 0.10, (tc - 0.5) * 0.85 - dist + (n0 - 0.5) * 0.22) * _Amount;
  float roar = smoothstep(0.5, 1.3, tc) * (1.0 - smoothstep(4.5, 8.5, tc + (n0 - 0.5) * 1.6));
  float warp = texture2D(_Noise, p / 260.0 + vec2(0.53, 0.19 + fract(t * 0.30))).r - 0.5;
  vec2 lick = vec2(warp * 0.20, 0.0);
  float nA = texture2D(_Noise, p / vec2(150.0, 330.0) + vec2(0.0, fract(t * 0.50)) + lick).r;
  float nB = texture2D(_Noise, p / vec2(64.0, 150.0) + vec2(0.37, fract(t * 0.85)) + lick * 1.6).g;
  float vein = texture2D(_Noise, p / vec2(210.0, 520.0) + vec2(0.0, fract(t * 0.42)) + lick * 1.2).b;
  float vein2 = texture2D(_Noise, p / vec2(170.0, 430.0) + vec2(0.61, fract(t * 0.62)) - lick).b;
  float flick = 0.94 + 0.06 * sin(t * 9.0 + n0 * 9.0) * sin(t * 5.3 + 1.7);
  float val = burnAt(q + vec2(warp * 0.05, 0.0)).b;
  val = 1.0 - (1.0 - val) / mix(0.22, 0.60, roar);
  float letter = smoothstep(0.485, 0.515, m.g);
  float body = nA * 0.75 + nB * 0.25;
  float cut = mix(0.50, 0.30, roar);
  float tongue = smoothstep(0.0, 0.20, val - 1.0 + body * 1.25 - cut) * smoothstep(0.0, 0.10, val);
  float core = smoothstep(0.0, 0.30, val - 1.0 + body * 1.05 - cut - 0.04);
  float thread = max(vein, vein2 * 0.8);
  tongue *= 0.15 + 0.85 * smoothstep(0.12, 0.65, thread + nB * 0.30);
  float onFace = letter * smoothstep(0.53, 0.60, m.g);
  float live = ig * smoothstep(0.0, 0.25, roar);
  tongue *= (1.0 - letter * 0.88 - onFace * 0.11) * live * flick * 0.8; core *= (1.0 - letter) * live * flick;
  float rim = letter * (1.0 - smoothstep(0.515, 0.565, m.g));
  vec3 warm = vec3(1.00, 0.66, 0.34) * (0.30 + 0.95 * m.r);
  float wa = onFace * ig * 0.16 * roar;
  vec3 col = warm * wa; float a = wa;
  float charred = ig * smoothstep(1.0, 3.8, tc + (n0 - 0.5) * 1.0) * (1.0 - smoothstep(12.5, 16.5, tc));
  float soot = texture2D(_Noise, p / 90.0 + vec2(0.41, 0.07)).g;
  float ca = letter * charred * (0.78 + 0.10 * soot);
  vec3 coal = vec3(0.082, 0.077, 0.074) * (0.55 + 1.0 * m.r) * (0.75 + 0.5 * soot);
  coal += vec3(0.38, 0.38, 0.37) * rim * (0.35 + 0.65 * soot);
  col = col * (1.0 - ca) + coal * ca; a = a + ca * (1.0 - a);
  float crack = max(texture2D(_Noise, p / 115.0 + vec2(0.17, 0.59)).b, texture2D(_Noise, p / 70.0 + vec2(0.77, 0.23)).b * 0.8);
  float cool = (1.0 - smoothstep(7.0, 13.8, tc)) * smoothstep(0.5, 1.6, tc);
  float breathe = 0.84 + 0.16 * sin(t * 1.1 + n0 * 14.0);
  float patchy = smoothstep(0.38, 0.62, texture2D(_Noise, p / 170.0 + vec2(0.05, 0.47)).r);
  float ember = smoothstep(0.43, 0.88, crack) * (0.25 + 0.75 * patchy) * letter * charred * max(roar * 0.9, cool * breathe);
  float heat = max(roar, cool * 0.85);
  col += mix(vec3(0.70, 0.035, 0.004), vec3(1.0, 0.46, 0.055), heat) * ember * 1.25;
  float subsurface = letter * charred * cool * (0.25 + 0.75 * patchy) * (0.55 + 0.45 * m.r);
  col += mix(vec3(0.20, 0.006, 0.001), vec3(0.48, 0.065, 0.004), heat) * subsurface * 0.42;
  float glint = smoothstep(0.90, 1.0, crack) * patchy * letter * charred * smoothstep(5.0, 7.0, tc) * (1.0 - smoothstep(8.5, 10.8, tc));
  col += vec3(1.0, 0.78, 0.35) * glint * (0.6 + 0.4 * sin(t * 6.0 + n0 * 40.0));
  float ra = rim * max(ig * 0.58 * smoothstep(0.0, 0.5, roar), charred * 0.22 * cool * breathe) * (0.75 + 0.5 * nA) * flick;
  col = col * (1.0 - ra) + mix(vec3(0.85, 0.20, 0.04), vec3(1.00, 0.52, 0.12), roar) * ra;
  float faceFire = smoothstep(0.72, 0.97, thread) * smoothstep(0.50, 0.80, nA) * onFace * live;
  col += vec3(1.0, 0.58, 0.16) * faceFire * 0.12;
  float nearL = smoothstep(0.20, 0.50, m.g) * (1.0 - letter);
  col += vec3(1.0, 0.40, 0.09) * nearL * nearL * smoothstep(0.0, 0.04, m.r) * ig * flick * (0.085 + 0.19 * m.r) * roar * (0.8 + 0.4 * nA);
  col += vec3(1.00, 0.40, 0.06) * tongue * 1.1 + vec3(1.0, 0.72, 0.22) * tongue * core + vec3(1.0, 0.95, 0.75) * core * core * tongue * 0.7;
  a = max(a, tongue * 0.45);
  vec2 sp = p + vec2((q.x - 0.5) * (0.6 - q.y) * 60.0, 0.0);
  float s3 = sparks(sp, t, 36.0, 95.0, 1.0) + sparks(sp + 17.0, t, 54.0, 150.0, 5.0) * 1.2 + sparks(sp + 91.0, t, 25.0, 60.0, 9.0) * 0.7;
  float zone = smoothstep(-1.0, -0.2, q.y) * (1.0 - smoothstep(0.80, 1.15, q.y)) * smoothstep(-0.20, 0.05, q.x) * (1.0 - smoothstep(0.95, 1.20, q.x));
  float igWide = smoothstep(0.0, 0.2, (tc - 0.7) * 0.85 - dist * 0.8) * _Amount;
  col += (vec3(1.0, 0.55, 0.16) * s3 + vec3(1.0, 0.9, 0.6) * s3 * s3) * zone * igWide * (0.02 * charred * cool + 0.55 * roar);
  float fall = q.y - 0.95;
  vec2 fp = vec2(p.x + (q.x - 0.5) * fall * 260.0, -p.y);
  float s4 = sparks(fp, t, 13.0, 170.0, 3.0) + sparks(fp + 40.0, t, 17.0, 250.0, 8.0) + sparks(fp + 77.0, t, 10.0, 120.0, 13.0);
  float shower = smoothstep(0.0, 0.06, fall) * (1.0 - smoothstep(0.15, 0.62, fall)) * exp(-(q.x - 0.5) * (q.x - 0.5) / 0.0676) * (0.6 + 0.8 * nA);
  float burst = smoothstep(0.7, 1.2, tc) * (1.0 - smoothstep(1.8, 3.4, tc)) * _Amount;
  col += (vec3(1.0, 0.58, 0.18) * s4 + vec3(1.0, 0.92, 0.65) * s4 * s4) * shower * burst * 0.35;
  float sm = texture2D(_Noise, p / vec2(330.0, 360.0) + vec2(0.29, fract(t * 0.13))).r * 0.6 + texture2D(_Noise, p / vec2(170.0, 190.0) + vec2(0.83, fract(t * 0.21))).r * 0.4;
  float side = (1.0 - smoothstep(-0.02, 0.16, q.x) + smoothstep(0.84, 1.02, q.x)) * smoothstep(-0.28, -0.08, q.x) * (1.0 - smoothstep(1.08, 1.28, q.x));
  float band = smoothstep(-0.45, 0.25, q.y) * (1.0 - smoothstep(0.85, 1.25, q.y));
  float sa = smoothstep(0.46, 0.70, sm) * side * band * smoothstep(2.0, 5.5, tc) * (1.0 - smoothstep(7.5, 11.0, tc)) * 0.35 * _Amount;
  vec3 smokeCol = vec3(0.25, 0.23, 0.22) * (0.75 + 0.5 * sm);
  col = col + smokeCol * sa * (1.0 - a); a = a + sa * (1.0 - a);
  col = clamp(col, 0.0, 1.0); a = clamp(a, 0.0, 1.0);
  float hit = clamp(max(a, max(col.r, max(col.g, col.b))) * 12.0, 0.0, 1.0);
  logo *= hit;
  vec3 rgb = clamp(logo.rgb * (1.0 - a) + col, 0.0, 1.0);
  gl_FragColor = vec4(rgb, max(logo.a * (1.0 - a) + a, max(rgb.r, max(rgb.g, rgb.b))));
}`;
  const VERT = "attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);}";
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const start = async () => {
    const [mask, noise] = await Promise.all([load("img/fire-mask.webp"), load("img/fire-noise.webp"), logo.decode()]);
    const c = document.createElement("canvas"); c.className = "fire"; c.setAttribute("aria-hidden", "true");
    const opt = { alpha: true, antialias: false, depth: false, powerPreference: "low-power" };
    const g2 = c.getContext("webgl2", opt), gl = g2 || c.getContext("webgl", opt);
    if (!gl) return;
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
    const u = n => gl.getUniformLocation(prog, n);
    [["_Base", logo], ["_Burn", mask], ["_Noise", noise]].forEach(([name, img], i) => {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, i === 0);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, i ? gl.NONE : gl.BROWSER_DEFAULT_WEBGL);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      const wrap = i === 2 ? gl.REPEAT : gl.CLAMP_TO_EDGE, mip = i === 0 && g2;
      if (mip) gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      gl.uniform1i(u(name), i);
    });
    gl.uniform1f(u("_Amount"), 1);
    const T = u("_T"), LOGO = u("_Logo"), PX = u("_Px");
    box.append(c);

    // The canvas reaches as far as the fire does, and never past the page's edges.
    let scale = 2;
    const fit = () => {
      const w = logo.offsetWidth, h = logo.offsetHeight, r = box.getBoundingClientRect(), page = document.documentElement.clientWidth;
      const l = Math.min(w * .22, r.left), rt = Math.min(w * .22, page - r.right), t = Math.min(h, r.top + scrollY), W = l + w + rt, H = t + h * 1.62;
      c.style.cssText = `left:${-l}px;top:${-t}px;width:${W}px;height:${H}px`;
      const k = Math.min(devicePixelRatio || 1, scale, Math.sqrt(9e5 / (W * H)));
      c.width = Math.round(W * k); c.height = Math.round(H * k);
      gl.viewport(0, 0, c.width, c.height); gl.uniform2f(PX, W, H); gl.uniform4f(LOGO, l, t, w, h);
    };
    fit();
    const draw = t => { gl.uniform1f(T, t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };

    // One loop is 20 s; from 18.6 s to 2.4 s the logo is plain steel and nothing is drawn. The first fire starts at once.
    let clock = 1.9, last = 0, id = 0, seen = true, slow = 0, count = 0, dark = false;
    const frame = now => {
      id = requestAnimationFrame(frame);
      const dt = now - last;
      if (dt < 10) return;                                       // 120 Hz screens: every other frame is enough
      last = now;
      clock += Math.min(dt, 100) / 1000;
      const beat = clock % 20, rest = beat < 2.4 || beat > 18.6;
      if (rest) { if (!dark) { gl.clear(gl.COLOR_BUFFER_BIT); dark = true; } return; }
      dark = false; draw(clock);
      if (dt < 250) { count++; if (dt > 40) slow++; }
      if (count === 45) {                                        // too heavy for this phone: fewer pixels, then the still logo
        if (slow > 20) { if (scale < .8) return stop(); scale = scale > 1.3 ? 1.2 : .75; fit(); draw(clock); }
        slow = count = 0;
      }
    };
    const run = () => { cancelAnimationFrame(id); id = 0; if (seen && !document.hidden && c.isConnected) { last = performance.now(); id = requestAnimationFrame(frame); } };
    const stop = () => { c.remove(); cancelAnimationFrame(id); id = 0; };
    new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; run(); }).observe(c);
    document.addEventListener("visibilitychange", run);
    new ResizeObserver(() => { fit(); if (!dark) draw(clock); }).observe(document.documentElement);
    c.addEventListener("webglcontextlost", stop);
    still.addEventListener("change", () => { if (still.matches) stop(); });
    logo.dataset.fire = "on";
    if (window.__fireTest) window.__fireTest({ draw, stop, gl, c, running: () => !!id, scale: () => scale });
  };
  const go = () => start().catch(() => {});
  if (document.readyState === "complete") go(); else addEventListener("load", go);
})();
