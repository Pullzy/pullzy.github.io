(() => {
  "use strict";

  const vertexSource = `
    attribute vec3 aPosition;
    attribute vec3 aNormal;
    uniform vec2 uViewport;
    uniform vec3 uOrigin;
    uniform vec3 uAngles;
    uniform vec2 uScale;
    varying vec3 vNormal;
    varying vec3 vLocal;
    varying vec3 vWorld;
    vec3 rotate(vec3 value) {
      float cy = cos(uAngles.y), sy = sin(uAngles.y);
      float cx = cos(uAngles.x), sx = sin(uAngles.x);
      float cz = cos(uAngles.z), sz = sin(uAngles.z);
      vec3 tilted = vec3(cy*value.x+sy*value.z, value.y, -sy*value.x+cy*value.z);
      tilted = vec3(tilted.x, cx*tilted.y-sx*tilted.z, sx*tilted.y+cx*tilted.z);
      return vec3(cz*tilted.x-sz*tilted.y, sz*tilted.x+cz*tilted.y, tilted.z);
    }
    void main() {
      vec3 position = rotate(aPosition * vec3(uScale, 1.0)) + uOrigin;
      vec2 projected = position.xy + vec2(-.09, .18) * position.z;
      gl_Position = vec4(projected.x / uViewport.x * 2.0 - 1.0, 1.0 - projected.y / uViewport.y * 2.0, -position.z * .01, 1.0);
      vLocal = aPosition;
      vNormal = rotate(aNormal);
      vWorld = position;
    }
  `;

  const fragmentSource = `
    precision highp float;
    uniform vec3 uMetal;
    uniform vec4 uDetails;
    uniform float uWarmth;
    varying vec3 vNormal;
    varying vec3 vLocal;
    varying vec3 vWorld;
    void main() {
      vec3 normal = normalize(vNormal);
      vec3 viewDirection = normalize(vec3(-.10, .17, 1.0));
      vec3 reflected = reflect(-viewDirection, normal);
      float key = max(0.0, dot(normal, normalize(vec3(-.53, -.48, 1.0))));
      float rim = pow(1.0 - max(0.0, dot(normal, viewDirection)), 2.0);
      vec3 softbox = normalize(vec3(-.48 + vLocal.x * .01, -.51 + vLocal.y * .005, .70));
      float gleam = pow(max(0.0, dot(reflected, softbox)), 14.0);
      float lineLight = pow(max(0.0, dot(reflected, normalize(vec3(.58, -.13, .51)))), 35.0);
      float orange = pow(max(0.0, dot(reflected, normalize(vec3(.22, .10, 1.0)))), 5.0);
      float bands = .86 + .14 * cos(vLocal.x*.12 + vLocal.y*.055 + normal.y*6.0);
      float stripePosition = (vLocal.x*.86 - vLocal.y*.39 + 4.0) / 13.0;
      float edgePosition = (vLocal.x*.88 + vLocal.y*.33 - 14.0) / 5.2;
      float faceStripe = exp(-stripePosition*stripePosition);
      float faceEdge = exp(-edgePosition*edgePosition);
      float face = max(0.0, normal.z);
      float grain = fract(sin(dot(mod(floor(vLocal.xy*12.0), 71.0), vec2(12.9898,78.233))) * 4375.859);
      float brushing = .97 + .014*sin(vLocal.y*15.0) + .025*grain;
      float falloff = 1.0 - min(.29, abs(vWorld.y - uDetails.z) * .0008);
      vec3 base = uMetal * (.31 + .49 * key + .27 * rim);
      vec3 warmReflection = vec3(1.0, .72, .48) * (gleam * .72 + face * faceStripe * .19);
      vec3 coldReflection = vec3(.83, .72, .66) * (lineLight * .55 + face * faceEdge * .075);
      vec3 specular = warmReflection + coldReflection;
      vec3 fire = vec3(1.0, .30, .07) * orange * (.11 + uWarmth*.39);
      vec3 metal = (base * bands + (specular + fire) * uDetails.x) * brushing * falloff;
      float weave = .80 + .10 * sin(vLocal.y*2.9) * cos(vLocal.x*3.6) + .07 * grain;
      vec3 fabric = uMetal * (.46 + .54 * key) * weave;
      gl_FragColor = vec4(mix(pow(metal, vec3(.78)), fabric, uDetails.y), uDetails.w);
    }
  `;

  const TWO_PI = Math.PI * 2;
  const SIDE_COUNT = 32;
  const clamp = (number, min, max) => Math.min(max, Math.max(min, number));
  const smooth = (min, max, value) => {
    const fraction = clamp((value - min) / (max - min), 0, 1);
    return fraction * fraction * (3 - 2 * fraction);
  };

  function point(x, y, z) {
    return [x, y, z];
  }

  function cross(first, second, third) {
    const ax = second[0] - first[0];
    const ay = second[1] - first[1];
    const az = second[2] - first[2];
    const bx = third[0] - first[0];
    const by = third[1] - first[1];
    const bz = third[2] - first[2];
    return [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
  }

  function orient(normal, x, y, z) {
    return normal[0] * x + normal[1] * y + normal[2] * z < 0
      ? normal.map((coordinate) => -coordinate)
      : normal;
  }

  function triangle(mesh, first, second, third, normal) {
    for (const vertex of [first, second, third]) mesh.push(...vertex, ...normal);
  }

  function quadrilateral(mesh, first, second, third, fourth, normal) {
    triangle(mesh, first, second, third, normal);
    triangle(mesh, first, third, fourth, normal);
  }

  function roundedRectangle(width, height, radius) {
    const corners = [
      [width / 2 - radius, height / 2 - radius],
      [-width / 2 + radius, height / 2 - radius],
      [-width / 2 + radius, -height / 2 + radius],
      [width / 2 - radius, -height / 2 + radius],
    ];
    const outline = [];
    for (let corner = 0; corner < corners.length; corner += 1) {
      for (let sample = 0; sample <= 4; sample += 1) {
        const angle = corner * Math.PI / 2 + sample * Math.PI / 8;
        outline.push([
          corners[corner][0] + Math.cos(angle) * radius,
          corners[corner][1] + Math.sin(angle) * radius,
        ]);
      }
    }
    return outline;
  }

  function solid(outline, depth, bevel) {
    const mesh = [];
    const top = outline.map(([x, y]) => point(x * (1 - bevel), y * (1 - bevel), depth));
    const edge = outline.map(([x, y]) => point(x, y, depth * .47));
    const bottom = outline.map(([x, y]) => point(x * (1 - bevel / 2), y * (1 - bevel / 2), 0));
    for (let index = 0; index < outline.length; index += 1) {
      const next = (index + 1) % outline.length;
      triangle(mesh, point(0, 0, depth), top[index], top[next], [0, 0, 1]);
      const [x, y] = outline[index];
      quadrilateral(mesh, top[index], edge[index], edge[next], top[next], orient(cross(top[index], edge[index], edge[next]), x, y, depth));
      quadrilateral(mesh, edge[index], bottom[index], bottom[next], edge[next], orient(cross(edge[index], bottom[index], bottom[next]), x, y, 0));
    }
    return mesh;
  }

  function makePull() {
    const outer = [], outerBevel = [], inner = [], innerBevel = [];
    const outerFoot = [], innerFoot = [];
    for (let index = 0; index < SIDE_COUNT; index += 1) {
      const angle = index * TWO_PI / SIDE_COUNT;
      const side = Math.sin(angle);
      const vertical = -Math.cos(angle);
      const x = Math.sign(side) * Math.abs(side) ** .64 * (25 + vertical * 4);
      const y = Math.sign(vertical) * Math.abs(vertical) ** .68 * 34;
      const heartX = side ** 3 * 16.4;
      const heartY = -(13 * Math.cos(angle) - 5 * Math.cos(angle * 2) - 2 * Math.cos(angle * 3) - Math.cos(angle * 4)) * .85 + 1.2;
      outer.push(point(x, y, 5.0));
      outerBevel.push(point(x * .9, y * .91, 9.0));
      outerFoot.push(point(x * .97, y * .97, .8));
      inner.push(point(heartX, heartY, 5.8));
      innerBevel.push(point(heartX * 1.15, heartY * 1.11, 9.0));
      innerFoot.push(point(heartX * .93, heartY * .93, .8));
    }

    const mesh = [];
    for (let index = 0; index < SIDE_COUNT; index += 1) {
      const next = (index + 1) % SIDE_COUNT;
      const [x, y] = outer[index];
      const [ix, iy] = inner[index];
      quadrilateral(mesh, outerBevel[index], innerBevel[index], innerBevel[next], outerBevel[next], [0, 0, 1]);
      quadrilateral(mesh, outer[index], outerBevel[index], outerBevel[next], outer[next], orient(cross(outer[index], outerBevel[index], outerBevel[next]), x, y, 8));
      quadrilateral(mesh, outer[index], outerFoot[index], outerFoot[next], outer[next], orient(cross(outer[index], outerFoot[index], outerFoot[next]), x, y, 0));
      const innerSlope = orient(cross(inner[index], innerBevel[index], innerBevel[next]), -ix, -iy, 10);
      quadrilateral(mesh, inner[index], innerBevel[index], innerBevel[next], inner[next], innerSlope);
      quadrilateral(mesh, inner[index], innerFoot[index], innerFoot[next], inner[next], orient(cross(inner[index], innerFoot[index], innerFoot[next]), -ix, -iy, 0));
    }
    return mesh;
  }

  function makeHeartRim() {
    const mesh=[];
    const edge=(index,scale)=>{
      const angle=index*TWO_PI/SIDE_COUNT;
      const x=Math.sin(angle)**3*16.4*1.15;
      const y=(-(13*Math.cos(angle)-5*Math.cos(angle*2)-2*Math.cos(angle*3)-Math.cos(angle*4))*.85+1.2)*1.11;
      return point(x*scale,y*scale,9.18);
    };
    for(let index=0;index<SIDE_COUNT;index++){
      quadrilateral(mesh,edge(index,1),edge(index,1.064),edge(index+1,1.064),edge(index+1,1),[0,0,1]);
    }
    return mesh;
  }

  function makeShader(gl, source, type) {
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

  function prepare(gl) {
    const program = gl.createProgram();
    gl.attachShader(program, makeShader(gl, vertexSource, gl.VERTEX_SHADER));
    const highPrecision = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
    const fragment = highPrecision?.precision ? fragmentSource : fragmentSource.replace("highp", "mediump");
    gl.attachShader(program, makeShader(gl, fragment, gl.FRAGMENT_SHADER));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program));
    }
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.clearColor(0, 0, 0, 0);

    const uniforms = {};
    for (const name of ["Viewport", "Origin", "Angles", "Scale", "Metal", "Details", "Warmth"]) {
      uniforms[name] = gl.getUniformLocation(program, `u${name}`);
    }
    const position = gl.getAttribLocation(program, "aPosition");
    const normal = gl.getAttribLocation(program, "aNormal");
    gl.enableVertexAttribArray(position);
    gl.enableVertexAttribArray(normal);
    return { uniforms, position, normal };
  }

  function layout(width, height, progress, options) {
    const scale = clamp(width / 250, .62, 1.5) * (options.scale || 1);
    return {
      scale,
      x: width * (options.center || .5),
      y: options.macro ? height*.19+height*.64*(1-progress) :
        height * (options.cinematic ? .92 - .82 * progress : options.centered ? .49 - .36 * progress : .70 - .46 * progress),
      width,
      height,
    };
  }

  function spread(y, handleY, height, closure) {
    const signedDistance = (handleY - y) / Math.max(handleY - height * .025, 32);
    return 28 * smooth(0, 1, signedDistance) * (1 - closure);
  }

  function toothGap(depth, geometry) {
    const {y, height, scale, closure} = geometry;
    const joined = closure + smooth(y - 10 * scale, y + 12 * scale, depth) * (1 - closure);
    return (spread(depth, y, height, closure) - joined * 6) * scale;
  }

  function openingGeometry(width, height, progress, zoom) {
    const geometry = layout(width, height, progress, {macro:true, scale:zoom});
    geometry.closure = entryClosure(progress);
    const y = clamp(geometry.y - 40 * geometry.scale, height * .045, height * .10);
    // Fit between the tips of the teeth, above the pull's metal bridge.
    const ry = Math.max(6, Math.min(height * .064, (geometry.y - 32 * geometry.scale - y) * .7));
    const rx = Math.max(4, geometry.scale * 2 + toothGap(y + ry * .42, geometry));
    return {x:geometry.x, y, rx, ry};
  }

  function entryClosure(progress) {
    return .59 * smooth(.04, 1, progress);
  }

  const drawn = new Set();

  class ZippyZipper {
    constructor(canvas) {
      this.canvas = canvas;
      this.losses = 0;
      this.start();
      drawn.add(this);
    }

    // The phone may take the drawing memory back (leaving the app, too many canvases). The zipper then
    // starts again on a fresh canvas, and after two losses it stays on the plain 2D drawing.
    start() {
      const { canvas } = this;
      this.gl = null;
      this.context = null;
      try {
        if (this.losses < 3) this.gl = canvas.getContext("webgl", { alpha: true, antialias: true, powerPreference: "low-power" });
        if (this.gl?.isContextLost()) this.gl = null;
        if (this.gl) this.build();
      } catch { this.gl = null; }
      if (this.gl) canvas.addEventListener("webglcontextlost", () => {
        if (this.canvas === canvas) requestAnimationFrame(() => this.redraw());
      }, { once: true });
      else this.context = canvas.getContext("2d");
    }

    revive() {
      this.losses += 1;
      const fresh = this.canvas.cloneNode(false);
      this.canvas.replaceWith(fresh);
      this.canvas = fresh;
      this.start();
      // A canvas that already belongs to WebGL gives no 2D context: take one more clean canvas for it.
      if (!this.gl && !this.context) {
        const plain = fresh.cloneNode(false);
        fresh.replaceWith(plain);
        this.canvas = plain;
        this.context = plain.getContext("2d");
      }
    }

    redraw() {
      if (this.last && this.canvas.isConnected) this.draw(...this.last);
    }

    build() {
      this.locations = prepare(this.gl);
      this.meshes = {
        toothL: this.buffer(solid([[-9, -3.6], [-3, -4.3], [3.5, -2.8], [10, -2.4], [11, -.6], [8, 2.45], [1, 2.6], [-3, 3.5], [-9, 3.5]], 3.2, .19)),
        toothR: this.buffer(solid([[9, -3.6], [3, -4.3], [-3.5, -2.8], [-10, -2.4], [-11, -.6], [-8, 2.45], [-1, 2.6], [3, 3.5], [9, 3.5]], 3.2, .19)),
        stitch: this.buffer(solid(roundedRectangle(1.8, 3.4, .7), 1.0, .14)),
        slider: this.buffer(solid([[-22, -11], [-18, -19], [18, -19], [22, -11], [19, 7], [9, 13], [-9, 13], [-19, 7]], 7, .20)),
        bridge: this.buffer(solid(roundedRectangle(29, 10, 4), 8.3, .17)),
        ring: this.buffer(makePull()),
        heartRim: this.buffer(makeHeartRim()),
        pin: this.buffer(solid(roundedRectangle(4.5, 5, 2), 8.9, .26)),
        tape: this.buffer([], this.gl.DYNAMIC_DRAW),
      };
    }

    buffer(values, usage = this.gl.STATIC_DRAW) {
      const gl = this.gl;
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(values), usage);
      return { buffer, count: values.length / 6 };
    }

    mesh(shape, loc, metal, details, angles = [0, 0, 0], scale = [1, 1]) {
      const gl = this.gl;
      const { uniforms, position, normal } = this.locations;
      gl.bindBuffer(gl.ARRAY_BUFFER, shape.buffer);
      gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 24, 0);
      gl.vertexAttribPointer(normal, 3, gl.FLOAT, false, 24, 12);
      gl.uniform3fv(uniforms.Origin, loc);
      gl.uniform3fv(uniforms.Angles, angles);
      gl.uniform2fv(uniforms.Scale, scale);
      gl.uniform3fv(uniforms.Metal, metal);
      gl.uniform4fv(uniforms.Details, details);
      gl.drawArrays(gl.TRIANGLES, 0, shape.count);
    }

    tape(geometry, side, details) {
      const { x, y, height, scale, closure } = geometry;
      const gl = this.gl;
      const mesh = [];
      const center = (depth) => x + side * (14 + spread(depth, y, height, closure)) * scale;
      for (let top = -9; top < height + 8; top += 9) {
        const bottom = top + 9;
        const topX = center(top);
        const bottomX = center(bottom);
        const start = topX - side * 4 * scale;
        const end = bottomX - side * 4 * scale;
        const outerTop = topX + side * 20 * scale;
        const outerBottom = bottomX + side * 20 * scale;
        quadrilateral(mesh, point(start, top, -3), point(end, bottom, -3), point(outerBottom, bottom, -3.6), point(outerTop, top, -3.6), [0, 0, 1]);
        quadrilateral(mesh, point(outerTop - side * 1.3 * scale, top, -2), point(outerBottom - side * 1.3 * scale, bottom, -2), point(outerBottom, bottom, -2), point(outerTop, top, -2), [side * .30, 0, 1]);
      }
      const tape = this.meshes.tape;
      gl.bindBuffer(gl.ARRAY_BUFFER, tape.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh), gl.DYNAMIC_DRAW);
      tape.count = mesh.length / 6;
      this.mesh(tape, [0, 0, 0], [.20, .10, .092], details);
    }

    draw(progress = 0, mode = "idle", time = 0, options = {}) {
      this.last = [progress, mode, time, options];
      if (this.gl ? this.gl.isContextLost() : !this.context) this.revive();
      const canvas = this.canvas;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const density = Math.min(window.devicePixelRatio || 1, 2);
      const pixelsWide = Math.round(width * density);
      const pixelsTall = Math.round(height * density);
      if (canvas.width !== pixelsWide || canvas.height !== pixelsTall) {
        canvas.width = pixelsWide;
        canvas.height = pixelsTall;
      }
      const geometry = layout(width, height, clamp(progress, options.centered ? -1 : 0, 1), options);
      const { x, y, scale } = geometry;
      const closure = mode === "match" ? options.macro ? entryClosure(progress) : smooth(.67, 1, progress) : 0;
      geometry.closure = closure;
      const active = mode === "match" || mode === "pull" || mode === "drag" || mode === "commit";
      const glow = options.macro ? .58+progress*.62 : mode === "match" ? 1 : active ? .53 : .17;

      if (!this.gl) {
        this.drawFallback(geometry, density, glow);
        return;
      }
      const gl = this.gl;
      const { uniforms } = this.locations;
      gl.viewport(0, 0, pixelsWide, pixelsTall);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(uniforms.Viewport, width, height);
      gl.uniform1f(uniforms.Warmth, glow);
      this.tape(geometry, -1, [0, 1, y, 1]);
      this.tape(geometry, 1, [0, 1, y, 1]);

      const ordinary = [0.84, 0.46, 0.49];
      const lit = [1, 0.58, 0.65];
      const stitch = [.62, .32, .23];
      const teethDetails = [.70, 0, y, 1];
      const pairGap = (depth) => toothGap(depth, geometry);
      const pitch = 10.2 * scale;
      for (const side of [-1, 1]) {
        for (let index = -1; index < height / pitch + 1; index += 1) {
          const depth = (index + (side > 0 ? .49 : 0)) * pitch;
          const gap = pairGap(depth);
          const tangent = (pairGap(depth + 2) - pairGap(depth - 2)) / 4;
          const distance = Math.abs(y - depth) / (28 * scale);
          const movement = active && !options.reducedMotion ? Math.max(0, 1 - distance) * Math.sin(time * 23 + index) * .15 : 0;
          this.mesh(side < 0 ? this.meshes.toothL : this.meshes.toothR,
            [x + side * (13 * scale + gap), depth, 0], index % 3 === 0 ? lit : ordinary, teethDetails,
            [0, movement, -side * Math.atan(tangent)], [scale, scale]);
          if (index % 2 === 0) {
            this.mesh(this.meshes.stitch, [x + side * (31 * scale + spread(depth, y, height, closure) * scale), depth, -1],
              stitch, [.27, 0, y, 1], [0, 0, -.44], [scale, scale]);
          }
        }
      }

      const sway = options.reducedMotion ? 0 : Math.sin(time * (active ? 8 : 2.2)) * (active ? .12 : .055);
      const pullX = x + sway * 5;
      this.mesh(this.meshes.slider, [x, y - 22 * scale, 2.4], [.40, .23, .18],
        [.93, 0, y, 1], [0, 0, 0], [scale, scale]);
      this.mesh(this.meshes.bridge, [x, y - 24 * scale, 6.0], lit, [1.0, 0, y, 1],
        [0, 0, 0], [scale, scale]);
      this.mesh(this.meshes.ring, [pullX, y + 3 * scale, 12.0], [1, .57, .35], [1.15, 0, y, 1],
        [.13 + sway, sway * .68, sway * .47], [scale * 1.09, scale * 1.12]);
      this.mesh(this.meshes.heartRim, [pullX, y + 3*scale,12.0], [1,.86,.48], [1.3,0,y,1],
        [.13+sway,sway*.68,sway*.47],[scale*1.09,scale*1.12]);
      for (const side of [-1, 1]) {
        this.mesh(this.meshes.pin, [x + side * 9 * scale, y - 23 * scale, 10.0], [.66, .33, .19],
          [1.0, 0, y, 1], [0, 0, 0], [scale, scale]);
      }
    }

    drawFallback(geometry, density, glow) {
      const context = this.context;
      if (!context) return;
      const { x, y, width, height, scale } = geometry;
      context.setTransform(density, 0, 0, density, 0, 0);
      context.clearRect(0, 0, width, height);
      const pitch = 10.2 * scale;
      const step = (depth) => 14 * scale + toothGap(depth, geometry);
      for (const side of [-1, 1]) {
        context.beginPath();
        for (let depth = 0; depth <= height + 10; depth += 10) {
          const horizontal = x + side * (step(depth) + 12 * scale);
          if (depth) context.lineTo(horizontal, depth);
          else context.moveTo(horizontal, depth);
        }
        context.lineWidth = 18 * scale;
        context.strokeStyle = "#301b1a";
        context.stroke();
        for (let depth = side > 0 ? pitch / 2 : 0; depth < height + pitch; depth += pitch) {
          const horizontal = x + side * step(depth);
          const metal = context.createLinearGradient(horizontal - 8 * scale, depth - 4 * scale, horizontal + 8 * scale, depth + 4 * scale);
          metal.addColorStop(0, "#3d221d");
          metal.addColorStop(.31, "#9e553c");
          metal.addColorStop(.52, "#e3ad7b");
          metal.addColorStop(.64, "#b77952");
          metal.addColorStop(1, "#4d2b24");
          context.fillStyle = metal;
          context.beginPath();
          context.roundRect(horizontal - 9 * scale, depth - 3.2 * scale, 18 * scale, 6.4 * scale, 2 * scale);
          context.fill();
        }
      }
      context.save();
      context.translate(x, y + 3 * scale);
      context.scale(scale, scale);
      context.shadowColor = "rgba(15,4,3,.9)";
      context.shadowBlur = 8;
      context.shadowOffsetY = 4;
      const metal = context.createLinearGradient(-24, -33, 30, 35);
      for (const [stop, color] of [[0, "#542b22"], [.22, "#ebad82"], [.31, "#f1d1a5"], [.47, "#a35e45"], [.68, "#5f3027"], [.87, glow > .5 ? "#f49254" : "#b27451"], [1, "#e1a87f"]]) {
        metal.addColorStop(stop, color);
      }
      context.strokeStyle = "#f7bd93";
      context.lineWidth = .9;
      context.fillStyle = metal;
      context.beginPath();
      context.roundRect(-20, -39, 40, 21, 6);
      context.fill();
      context.beginPath();
      context.roundRect(-27, -31, 54, 62, [12, 12, 17, 17]);
      context.moveTo(0, -7);
      context.bezierCurveTo(-8, -20, -22, -8, -14, 4);
      context.lineTo(0, 17);
      context.lineTo(14, 4);
      context.bezierCurveTo(22, -8, 8, -20, 0, -7);
      context.closePath();
      context.fill("evenodd");
      context.shadowColor = "transparent";
      context.stroke();
      context.beginPath();
      context.moveTo(0,-7);
      context.bezierCurveTo(-8,-20,-22,-8,-14,4);
      context.lineTo(0,17);
      context.lineTo(14,4);
      context.bezierCurveTo(22,-8,8,-20,0,-7);
      context.strokeStyle="#fff0ba";
      context.lineWidth=1.1;
      context.stroke();
      context.restore();
    }
  }

  // Safari can also hand back an empty picture without saying so: draw again whenever the page returns.
  const redrawAll = () => {
    if (document.hidden) return;
    requestAnimationFrame(() => { for (const zipper of drawn) zipper.redraw(); });
  };
  document.addEventListener("visibilitychange", redrawAll);
  window.addEventListener("pageshow", redrawAll);
  window.addEventListener("focus", redrawAll);

  ZippyZipper.openingGeometry = openingGeometry;
  window.ZippyZipper = ZippyZipper;
})();
