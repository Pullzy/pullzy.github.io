(() => {
  const flameVertex = `
    attribute vec2 aPoint;
    void main() { gl_Position = vec4(aPoint, 0.0, 1.0); }
  `;

  const flameFragment = `
    precision mediump float;
    uniform vec2 uResolution;
    uniform vec2 uWick;
    uniform float uTime;
    uniform float uHeight;
    uniform float uReduced;

    float random(vec2 p) {
      p = fract(p * vec2(123.41, 456.21));
      p += dot(p, p + 39.17);
      return fract(p.x * p.y);
    }

    float noise(vec2 p) {
      vec2 cell = floor(p);
      vec2 sub = fract(p);
      sub = sub * sub * (3.0 - 2.0 * sub);
      return mix(mix(random(cell), random(cell + vec2(1.0, 0.0)), sub.x),
                 mix(random(cell + vec2(0.0, 1.0)), random(cell + 1.0), sub.x), sub.y);
    }

    float turbulence(vec2 p) {
      return noise(p) * 0.58 + noise(p * 2.13 + 8.0) * 0.28
             + noise(p * 4.09 + 15.0) * 0.14;
    }

    vec2 tongue(vec2 p, float t, float drive, float phase, float thinness) {
      float y = max(0.0, p.y);
      vec2 flow = vec2(p.x * 7.5 + phase, p.y * 3.6 - t * 2.5);
      float rough = turbulence(flow);
      float lean = sin(t * 2.6 + phase + y * 3.1) * 0.12;
      float twist = (noise(vec2(y * 4.7 - t * 2.1, phase)) - 0.5) * 0.37;
      float center = (lean + twist) * y + (drive * 0.33) * y * y;
      float tip = max(0.48, 0.86 + rough * 0.39 + drive * 0.12);
      float taper = pow(max(0.0, 1.0 - y / tip), 0.77);
      float wick = 0.56 + smoothstep(0.0, .23, y) * .44;
      float width = (0.265 + rough * 0.15) * taper * thinness * wick;
      float split = turbulence(flow + vec2(19.7, 13.4));
      float edge = width - abs(p.x - center + (split - .5) * y * 0.16);
      float bottom = smoothstep(-0.045, 0.09, p.y);
      float folds = turbulence(flow * vec2(2.9, 2.1) - vec2(t * 1.25, 4.0));
      float filaments = smoothstep(.27, .76, folds);
      float shape = smoothstep(-0.029, 0.035, edge + (folds - .5) * y * .042) * bottom;
      shape *= mix(.78, 1.0, filaments);
      shape *= 1.0 - smoothstep(tip * 0.74, tip + 0.04, y);
      float heat = smoothstep(-0.033, 0.22, edge) * (0.97 - 0.62 * y) + filaments * shape * .075;
      return vec2(shape, heat) * (0.59 + rough * 0.61);
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / uResolution;
      vec2 p = vec2((uv.x - uWick.x) * uResolution.x / uResolution.y,
                     uv.y - uWick.y) / uHeight;
      float t = mix(uTime, 2.3, uReduced);
      float initial = smoothstep(0.0, 0.29, t);
      float flash = exp(-abs(t - .23) * 9.0) * (1.0 - uReduced);
      vec2 scaled = p / vec2(0.69 + 0.31 * initial, 0.28 + 0.72 * initial + flash * 0.21);

      float flame = 0.0;
      float heat = 0.0;
      if (scaled.y > -0.055 && scaled.y < 1.42 && abs(scaled.x) < .76) {
        vec2 left = tongue(vec2(scaled.x + scaled.y * 0.15, scaled.y * 1.14), t, -.67, 0.7, 1.0);
        vec2 center = tongue(scaled, t, 0.22, 4.7, 0.84);
        vec2 right = tongue(vec2(scaled.x - scaled.y * 0.14, scaled.y * 1.21), t, .52, 7.3, 0.72);
        flame = max(left.x * 0.83, max(center.x, right.x * 0.86));
        flame *= smoothstep(-0.055, 0.16, scaled.y) * initial;
        heat = max(left.y * 0.83, max(center.y, right.y));
      }

      float smoke = 0.0;
      if (p.y > .65 && p.y < 1.85 && abs(p.x) < 1.3) {
        vec2 smokeField = vec2(p.x * 4.7 + p.y * 0.49, p.y * 2.5 - t * 0.78);
        float smokeNoise = turbulence(smokeField);
        float column = (p.x + (smokeNoise - .5) * .53) / (.27 + p.y * .15);
        smoke = exp(-column * column);
        smoke *= smoothstep(0.65, 1.15, p.y) * (1.0 - smoothstep(1.12, 1.85, p.y));
        smoke *= smokeNoise * initial;
      }

      float radius = length(vec2(p.x * .81, (p.y - .27) * .69));
      float glow = exp(-radius * 3.05) * (0.30 + flash * 0.35) * initial;
      float halo = exp(-length(p - vec2(0.0, 0.08)) * 1.5) * (0.14 + flash * 0.14) * initial;
      float heatMix = clamp(heat * 1.24 + glow * 0.25, 0.0, 1.0);
      vec3 orange = mix(vec3(1.0, .236, .051), vec3(1.0, .65, .20), smoothstep(.01, .75, heatMix));
      vec3 hot = mix(orange, vec3(1.0, .94, .77), smoothstep(.48, .82, heatMix));
      float flameAlpha = clamp(flame * (0.83 + heat * 0.26), 0.0, 0.94);
      vec3 color = (vec3(0.24, 0.116, 0.10) * smoke * .16 + vec3(.92, .22, .045) * glow
                   + vec3(.59, .12, .024) * halo) * (1.0 - flameAlpha) + hot * flameAlpha;
      float alpha = clamp(flameAlpha + (glow + halo + smoke * .14) * (1.0 - flameAlpha), 0.0, 1.0);
      gl_FragColor = vec4(min(color, vec3(alpha)), alpha);
    }
  `;

  const sparkVertex = `
    attribute vec4 aSpark;
    varying float vOpacity;
    void main() {
      gl_Position = vec4(aSpark.xy, 0.0, 1.0);
      gl_PointSize = aSpark.z;
      vOpacity = aSpark.w;
    }
  `;

  const sparkFragment = `
    precision mediump float;
    varying float vOpacity;
    void main() {
      vec2 offset = gl_PointCoord - 0.5;
      float radius = length(offset * vec2(1.18, 0.84)) * 2.0;
      float point = (1.0 - smoothstep(.07, .35, radius));
      float glow = (1.0 - smoothstep(.05, 1.0, radius)) * 0.35;
      float alpha = (point * .65 + glow) * vOpacity;
      vec3 color = mix(vec3(1.0, .30, .063), vec3(1.0, .91, .66), point);
      gl_FragColor = vec4(color * alpha, alpha);
    }
  `;

  function compile(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const error = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(error);
    }
    return shader;
  }

  function link(gl, vertexSource, fragmentSource) {
    const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
    const program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const error = gl.getProgramInfoLog(program);
      gl.deleteProgram(program);
      throw new Error(error);
    }
    return program;
  }

  class FireGL {
    constructor(gl) {
      this.gl = gl;
      this.flame = link(gl, flameVertex, flameFragment);
      this.sparks = link(gl, sparkVertex, sparkFragment);
      this.point = gl.getAttribLocation(this.flame, 'aPoint');
      this.spark = gl.getAttribLocation(this.sparks, 'aSpark');
      this.uniforms = Object.fromEntries(['uResolution', 'uWick', 'uTime', 'uHeight', 'uReduced']
        .map(name => [name, gl.getUniformLocation(this.flame, name)]));
      this.screenBuffer = gl.createBuffer();
      this.sparkBuffer = gl.createBuffer();
      this.sparkData = new Float32Array(64 * 4);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.screenBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.sparkBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, this.sparkData.byteLength, gl.DYNAMIC_DRAW);
      gl.clearColor(0, 0, 0, 0);
    }

    draw(scene) {
      const { gl, uniforms } = this;
      const { width, height, x, y, size, time, reduced, embers } = scene;
      gl.viewport(0, 0, width, height);
      gl.disable(gl.BLEND);
      gl.useProgram(this.flame);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.screenBuffer);
      gl.enableVertexAttribArray(this.point);
      gl.vertexAttribPointer(this.point, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(uniforms.uResolution, width, height);
      gl.uniform2f(uniforms.uWick, x, 1 - y);
      gl.uniform1f(uniforms.uTime, time);
      gl.uniform1f(uniforms.uHeight, size);
      gl.uniform1f(uniforms.uReduced, Number(reduced));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disableVertexAttribArray(this.point);
      if (!embers.length) return;

      gl.useProgram(this.sparks);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.sparkBuffer);
      gl.enableVertexAttribArray(this.spark);
      gl.vertexAttribPointer(this.spark, 4, gl.FLOAT, false, 0, 0);
      embers.forEach((ember, index) => {
        const offset = index * 4;
        this.sparkData[offset] = ember.x * 2 - 1;
        this.sparkData[offset + 1] = 1 - ember.y * 2;
        this.sparkData[offset + 2] = ember.radius * scene.density;
        this.sparkData[offset + 3] = ember.opacity;
      });
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.sparkData.subarray(0, embers.length * 4));
      gl.drawArrays(gl.POINTS, 0, embers.length);
      gl.disableVertexAttribArray(this.spark);
    }

    clear() {
      this.gl.clear(this.gl.COLOR_BUFFER_BIT);
    }
  }

  class FireCanvas {
    constructor(context) {
      this.context = context;
    }

    draw(scene) {
      const { context: ctx } = this;
      const { width, height, size, time, reduced, embers } = scene;
      const x = width * scene.x;
      const y = height * scene.y;
      const t = reduced ? 2.3 : time;
      const growth = Math.min(1, t * 3.3);
      const reach = size * height * (0.35 + growth * 0.65);
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.globalAlpha = growth;
      const glow = ctx.createRadialGradient(x, y - reach * 0.27, 0, x, y - reach * 0.27, reach * 0.92);
      glow.addColorStop(0, 'rgba(255,127,54,.46)');
      glow.addColorStop(.47, 'rgba(255,61,22,.22)');
      glow.addColorStop(1, 'rgba(255,61,22,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - reach, y - reach * 1.3, reach * 2, reach * 2);
      ctx.globalCompositeOperation = 'lighter';
      for (let index = 0; index < 6; index++) {
        const phase = index * 1.39 + t * (3.7 + index * 0.17);
        const lean = Math.sin(phase) * reach * (0.16 + index * 0.015);
        const tip = y - reach * (0.68 + index * .044 + Math.sin(phase * 1.46) * .12);
        const root = x + Math.cos(phase) * reach * .07;
        const spread = reach * (0.13 + index * .012);
        const gradient = ctx.createLinearGradient(root, y, root + lean, tip);
        gradient.addColorStop(0, 'rgba(255,113,44,0)');
        gradient.addColorStop(.17, 'rgba(255,212,94,.26)');
        gradient.addColorStop(.45, 'rgba(255,119,37,.38)');
        gradient.addColorStop(.76, 'rgba(225,41,17,.31)');
        gradient.addColorStop(1, 'rgba(209,30,16,0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(root - spread * .55, y);
        ctx.bezierCurveTo(root - spread * 1.4, y - reach * .4, root + lean, tip + reach * .24, root + lean, tip);
        ctx.bezierCurveTo(root + lean + spread * 1.25, tip + reach * .3, root + spread, y - reach * .22, root + spread * .65, y);
        ctx.closePath();
        ctx.fill();
      }
      for (const ember of embers) {
        const radius = ember.radius * scene.density * .55;
        const sx = ember.x * width;
        const sy = ember.y * height;
        const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, radius);
        glow.addColorStop(0, `rgba(255,243,194,${ember.opacity})`);
        glow.addColorStop(.25, `rgba(255,122,50,${ember.opacity * .75})`);
        glow.addColorStop(1, 'rgba(255,80,17,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(sx - radius, sy - radius, radius * 2, radius * 2);
      }
      ctx.restore();
    }

    clear() {
      const ctx = this.context;
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    }
  }

  class ZippyFire {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.x = options.x ?? .5;
      this.y = options.y ?? .52;
      this.size = options.size ?? .31;
      this.embers = [];
      this.render = this.render.bind(this);
      this.resize = this.resize.bind(this);
      this.observer = typeof ResizeObserver === 'function' ? new ResizeObserver(this.resize) : null;
      let gl;
      try {
        gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, stencil: false });
        if (gl) this.renderer = new FireGL(gl);
      } catch {
        if (gl) {
          const fallback = document.createElement('canvas');
          fallback.className = canvas.className;
          fallback.style.cssText = canvas.style.cssText;
          fallback.style.position = 'absolute';
          fallback.style.inset = '0';
          fallback.style.width = '100%';
          fallback.style.height = '100%';
          fallback.style.pointerEvents = 'none';
          fallback.setAttribute('aria-hidden', 'true');
          canvas.after(fallback);
          this.canvas = fallback;
        }
      }
      if (!this.renderer) {
        const context = this.canvas.getContext('2d');
        if (context) this.renderer = new FireCanvas(context);
      }
    }

    start(options = {}) {
      this.stop();
      if (!this.renderer) return;
      this.reduced = options.reduced ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.active = true;
      this.startedAt = performance.now();
      this.lastEmber = 0;
      this.resize();
      this.observer?.observe(this.canvas);
      if (!this.reduced) this.frame = requestAnimationFrame(this.render);
    }

    stop() {
      this.active = false;
      cancelAnimationFrame(this.frame);
      this.observer?.disconnect();
      this.embers.length = 0;
      this.renderer?.clear();
    }

    resize() {
      if (!this.active) return;
      const { width, height } = this.canvas.getBoundingClientRect();
      if (!width || !height) return;
      const density = Math.min(window.devicePixelRatio || 1, 1.45, Math.sqrt(310000 / (width * height)));
      const bufferWidth = Math.round(width * density);
      const bufferHeight = Math.round(height * density);
      if (this.canvas.width !== bufferWidth) this.canvas.width = bufferWidth;
      if (this.canvas.height !== bufferHeight) this.canvas.height = bufferHeight;
      this.density = density;
      if (this.reduced) this.draw(2.3, []);
    }

    updateEmbers(time) {
      const ignition = time < .52;
      const interval = ignition ? .011 : .063;
      if (time - this.lastEmber >= interval) {
        this.lastEmber = time;
        for (let index = 0; index < (ignition ? 2 : 1); index++) {
          if (this.embers.length >= 64) break;
          this.embers.push({
            birth: time, life: 0.62 + Math.random() * 1.27, seed: Math.random() * 9,
            dx: (Math.random() - 0.5) * (ignition ? .73 : .33),
            dy: (0.22 + Math.random() * .45) * (ignition ? 1 : .73),
            offset: (Math.random() - 0.5) * .16, radius: 2 + Math.random() * 5,
          });
        }
      }
      this.embers = this.embers.filter(ember => time - ember.birth < ember.life);
      const aspect = this.canvas.height / this.canvas.width;
      return this.embers.map(ember => {
        const age = time - ember.birth;
        const flicker = 0.63 + 0.37 * Math.sin(age * 20 + ember.seed) ** 2;
        return {
          x: this.x + (ember.offset * this.size + age * ember.dx * .58 + Math.sin(age * 6 + ember.seed) * age * .025) * aspect,
          y: this.y - this.size * .16 - age * ember.dy + age * age * .075,
          radius: ember.radius * (1 - .47 * age / ember.life),
          opacity: (1 - age / ember.life) ** 1.4 * flicker,
        };
      });
    }

    draw(time, embers) {
      if (!this.density || this.canvas.width < 2 || this.canvas.height < 2) return;
      this.renderer.draw({
        width: this.canvas.width, height: this.canvas.height, density: this.density,
        x: this.x, y: this.y, size: this.size, time, reduced: this.reduced, embers,
      });
    }

    render(now) {
      if (!this.active) return;
      const time = (now - this.startedAt) / 1000;
      this.draw(time, this.updateEmbers(time));
      this.frame = requestAnimationFrame(this.render);
    }
  }

  window.ZippyFire = ZippyFire;
})();
