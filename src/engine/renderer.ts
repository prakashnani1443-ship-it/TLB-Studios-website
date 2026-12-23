// Everything that talks to the graphics card: programs, the two meshes, the
// render targets, and the order in which one picture is drawn.
import {
  PI,
  RAD,
  lookAt,
  mulMat,
  norm,
  perspective,
  clamp,
  lerp,
  type V3,
} from "./maths";
import type { Rect } from "./scenes";
import {
  BACKDROP_FRAG,
  BLADE_FRAG,
  BLADE_VERT,
  DOWN_FRAG,
  FINISH_FRAG,
  FLOOR_FRAG,
  FLOOR_VERT,
  LIGHT_FRAG,
  LIGHT_VERT,
  POST_VERT,
  QUAD_VERT,
  SHADOW_FRAG,
  UP_FRAG,
  WORD_FRAG,
} from "./shaders";
import type { Word } from "./words";

/** Numbers per instance, and the most instances of one mesh. */
const STRIDE = 24;
const MOST = 420;
const SUN = norm([-0.45, 0.8, 0.5]);

/** Where a building meets the floor: x, z, half depth, how much of it is there. */
export type Foot = [number, number, number, number];
/** Most buildings on the floor at once, while one scene turns into the next. */
const FEET = 4;

export type Shot = {
  eye: V3;
  target: V3;
  /** distance to the target, tangent of half the field of view, place on the screen */
  dist: number;
  tan: number;
  shift: [number, number];
  day: number;
  fog: number;
  floor: number;
  ground: Foot[];
  glow: [number, number];
  time: number;
  grain: number;
  /** drawn flat behind the blades */
  flat: { word: Word; rect: Rect; alpha: number }[];
  /** drawn as a wall standing in the scene */
  wall?: { word: Word; cap: number; x: number; alpha: number };
};

type Target = {
  frame: WebGLFramebuffer;
  texture: WebGLTexture;
  depth?: WebGLRenderbuffer;
  w: number;
  h: number;
};

export type Renderer = ReturnType<typeof createRenderer>;

/** A phone gets a smaller shadow, a smaller reflection and fewer layers of grain: details its screen is too small to show. */
export function createRenderer(gl: WebGL2RenderingContext, phone: boolean) {
  const SHADOW = phone ? 1024 : 1536;
  const MIRROR = phone ? 0.34 : 0.45;
  /* ---------- programs ---------- */
  /* nothing asks for a result here, so the browser can compile away from the main thread */
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const shader = (type: number, source: string) => {
    const s = gl.createShader(type)!;
    /* the version has to stay the first line */
    gl.shaderSource(s, phone ? source.replace("\n", "\n#define LITE\n") : source);
    gl.compileShader(s);
    return s;
  };
  const program = (vert: string, frag: string) => {
    const p = gl.createProgram();
    const parts = [
      shader(gl.VERTEX_SHADER, vert),
      shader(gl.FRAGMENT_SHADER, frag),
    ];
    parts.forEach((s) => gl.attachShader(p, s));
    gl.linkProgram(p);
    let found: Record<string, WebGLUniformLocation> | undefined;
    return {
      p,
      /** uniform locations, looked up the first time they are needed */
      get u() {
        if (found) return found;
        found = {};
        if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost())
          console.error(
            gl.getProgramInfoLog(p),
            ...parts.map((s) => gl.getShaderInfoLog(s)),
          );
        for (
          let i = 0;
          i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
          i++
        ) {
          const { name } = gl.getActiveUniform(p, i)!;
          found[name] = gl.getUniformLocation(p, name)!;
        }
        return found;
      },
    };
  };
  const programs = {
    blade: program(BLADE_VERT, BLADE_FRAG),
    light: program(LIGHT_VERT, LIGHT_FRAG),
    shadow: program(BLADE_VERT, SHADOW_FRAG),
    floor: program(FLOOR_VERT, FLOOR_FRAG),
    backdrop: program(QUAD_VERT, BACKDROP_FRAG),
    word: program(QUAD_VERT, WORD_FRAG),
    down: program(POST_VERT, DOWN_FRAG),
    up: program(POST_VERT, UP_FRAG),
    finish: program(POST_VERT, FINISH_FRAG),
  };
  type Program = (typeof programs)["blade"];
  const ready = () =>
    new Promise<void>((done) => {
      const check = () => {
        const finished =
          !parallel ||
          Object.values(programs).every(({ p }) =>
            gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR),
          );
        if (finished || gl.isContextLost()) done();
        else setTimeout(check, 30);
      };
      setTimeout(check, 30);
    });

  /* ---------- meshes ---------- */
  const cosSin = (t: number) => [Math.cos(t), Math.sin(t)];

  /** A plain block with soft edges: light, thread, person. */
  function blockShape() {
    const v: number[] = [];
    const ix: number[] = [];
    const outline = [
      [1, 1, 0],
      [-1, 1, 90],
      [-1, -1, 180],
      [1, -1, 270],
    ].flatMap(([x, y, a]) =>
      [0, 45, 90].map((d) => [x, y, ...cosSin((a + d) * RAD)]),
    );
    const n = outline.length;
    for (const [z, a, b] of [
      [1, 0, 1],
      [1, 1, 0],
      [-1, 1, 0],
      [-1, 0, -1],
    ])
      for (const [x, y, nx, ny] of outline)
        v.push(x, y, z, 9, nx * a, ny * a, b, 0);
    for (let i = 1; i < n - 1; i++)
      ix.push(0, i, i + 1, 3 * n, 3 * n + i + 1, 3 * n + i);
    return { v, ix, n, rows: 3 };
  }

  /** The blade. Its points say where they sit on the mark; the shader does the rest. */
  function bladeShape() {
    const v: number[] = [];
    const ix: number[] = [];
    const Q = PI / 4;
    const outline: number[][] = [
      [0, 0, -Math.SQRT2, 0, Q],
      [1, Q, -1, 0, Q],
    ];
    for (let i = 0; i <= 8; i++) {
      const [a, b] = cosSin(PI - (PI * i) / 8);
      outline.push([1, Q, a, Math.max(b, 0.001), Q]);
    }
    outline.push([1, Q, 1, 0, Q]);
    for (let i = 0; i <= 5; i++) {
      const a = Q - (i * PI) / 10;
      outline.push([0, a, 1, 0, a]);
    }
    outline.push([-1, -Q, 1, 0, -Q]);
    for (let i = 0; i <= 8; i++) {
      const [a, b] = cosSin((PI * i) / 8);
      outline.push([-1, -Q, a, Math.max(b, 0.001), -Q]);
    }
    outline.push([-1, -Q, -1, 0, -Q], [0, 0, -Math.SQRT2, 0, -Q]);
    const rows = [
      [1, 0, 1, 1],
      [1, 0, 1, 0],
      [1, 1, 0, 0],
      [-1, 1, 0, 0],
      [-1, 0, -1, 0],
      [-1, 0, -1, 1],
    ];
    for (const [z, a, b, middle] of rows)
      for (const [u, va, cn, ct, na] of outline)
        v.push(u, va, middle ? 0 : cn, middle ? 0 : ct, na, a, b, z);
    return { v, ix, n: outline.length, rows: 5 };
  }

  const createMesh = ({ v, ix, n, rows }: ReturnType<typeof blockShape>) => {
    for (let r = 0; r < rows; r++)
      for (let i = 0; i < n; i++) {
        const a = r * n + i;
        const b = r * n + ((i + 1) % n);
        ix.push(a, a + n, b, b, a + n, b + n);
      }
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    for (let l = 0; l < 2; l++) {
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, l * 16);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, MOST * STRIDE * 4, gl.DYNAMIC_DRAW);
    for (let l = 2; l < 8; l++) {
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, 4, gl.FLOAT, false, STRIDE * 4, (l - 2) * 16);
      gl.vertexAttribDivisor(l, 1);
    }
    return {
      vao,
      buffer,
      points: ix.length,
      solid: new Float32Array(MOST * STRIDE),
      glass: new Float32Array(MOST * STRIDE),
      solids: 0,
      glasses: 0,
      /** Adds one instance for this picture. Six groups of four numbers. */
      add(numbers: number[], glass = false) {
        (glass ? this.glass : this.solid).set(
          numbers,
          (glass ? this.glasses++ : this.solids++) * STRIDE,
        );
      },
    };
  };
  const blocks = createMesh(blockShape());
  const blades = createMesh(bladeShape());
  const meshes = [blocks, blades];

  const quad = gl.createVertexArray();
  gl.bindVertexArray(quad);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const strip = () => {
    gl.bindVertexArray(quad);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  /* ---------- render targets ---------- */
  const texture = (
    w: number,
    h: number,
    format: number = gl.R11F_G11F_B10F,
    mips = false,
  ) => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    const levels = mips ? 1 + Math.floor(Math.log2(Math.max(w, h))) : 1;
    gl.texStorage2D(gl.TEXTURE_2D, levels, format, w, h);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const depthBuffer = (w: number, h: number, samples: number) => {
    const r = gl.createRenderbuffer()!;
    gl.bindRenderbuffer(gl.RENDERBUFFER, r);
    gl.renderbufferStorageMultisample(
      gl.RENDERBUFFER,
      samples,
      gl.DEPTH_COMPONENT24,
      w,
      h,
    );
    gl.framebufferRenderbuffer(
      gl.FRAMEBUFFER,
      gl.DEPTH_ATTACHMENT,
      gl.RENDERBUFFER,
      r,
    );
    return r;
  };
  const createTarget = (
    w: number,
    h: number,
    { mips = false, depth = false, format = gl.R11F_G11F_B10F as number } = {},
  ): Target => {
    const t = texture(w, h, format, mips);
    const frame = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      t,
      0,
    );
    return {
      frame,
      texture: t,
      depth: depth ? depthBuffer(w, h, 0) : undefined,
      w,
      h,
    };
  };

  const shadowMap = texture(SHADOW, SHADOW, gl.DEPTH_COMPONENT24);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_COMPARE_MODE,
    gl.COMPARE_REF_TO_TEXTURE,
  );
  const shadowFrame = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFrame);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.DEPTH_ATTACHMENT,
    gl.TEXTURE_2D,
    shadowMap,
    0,
  );
  gl.drawBuffers([gl.NONE]);

  let W = 0;
  let HH = 0;
  type Size = {
    smooth: {
      frame: WebGLFramebuffer;
      colour: WebGLRenderbuffer;
      depth: WebGLRenderbuffer;
    };
    main: Target;
    mirror: Target;
    blooms: Target[];
  };
  /** One set for a picture at rest, one for a picture in motion: changing over costs nothing. */
  const sizes: (Size | undefined)[] = [];

  function resize(w: number, h: number, shares: number[]) {
    W = Math.max(8, Math.round(w));
    HH = Math.max(8, Math.round(h));
    gl.canvas.width = W;
    gl.canvas.height = HH;
    shares.forEach((share, k) => reshape(k, share));
  }

  /** Gives one set a share of the full resolution. */
  function reshape(k: number, share: number) {
    const sized = sizes[k];
    if (sized) {
      for (const t of [sized.main, sized.mirror, ...sized.blooms]) {
        gl.deleteFramebuffer(t.frame);
        gl.deleteTexture(t.texture);
        if (t.depth) gl.deleteRenderbuffer(t.depth);
      }
      gl.deleteFramebuffer(sized.smooth.frame);
      gl.deleteRenderbuffer(sized.smooth.colour);
      gl.deleteRenderbuffer(sized.smooth.depth);
    }
    const w = Math.max(8, Math.round(W * share));
    const h = Math.max(8, Math.round(HH * share));
    const frame = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    const colour = gl.createRenderbuffer()!;
    gl.bindRenderbuffer(gl.RENDERBUFFER, colour);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, 4, gl.RGB10_A2, w, h);
    gl.framebufferRenderbuffer(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.RENDERBUFFER,
      colour,
    );
    const depth = depthBuffer(w, h, 4);

    const blooms: Target[] = [];
    for (let i = 1, bw = w, bh = h; i < 6; i++) {
      bw = Math.max(2, bw >> 1);
      bh = Math.max(2, bh >> 1);
      blooms.push(createTarget(bw, bh));
    }
    sizes[k] = {
      smooth: { frame, colour, depth },
      main: createTarget(w, h, { format: gl.RGB10_A2 }),
      mirror: createTarget((w * MIRROR) | 0, (h * MIRROR) | 0, {
        format: gl.RGB10_A2,
        mips: true,
        depth: true,
      }),
      blooms,
    };
  }

  /* ---------- one picture ---------- */
  function begin() {
    meshes.forEach((m) => (m.solids = m.glasses = 0));
  }

  /** Where a camera stands, as one matrix. */
  const matrixOf = (s: Shot) =>
    mulMat(
      perspective(s.tan, W / HH, 0.3, 260, s.shift[0], s.shift[1]),
      lookAt(s.eye, s.target),
    );

  function render(s: Shot, view: Float32Array, k: number) {
    const size = sizes[k];
    if (!size) return;
    const { main, mirror, smooth, blooms } = size;
    for (const m of meshes) {
      gl.bindBuffer(gl.ARRAY_BUFFER, m.buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.solid, 0, m.solids * STRIDE);
      if (m.glasses)
        gl.bufferSubData(
          gl.ARRAY_BUFFER,
          m.solids * STRIDE * 4,
          m.glass,
          0,
          m.glasses * STRIDE,
        );
    }

    /* the sun looks at whatever the camera looks at */
    const reach = clamp(s.dist * s.tan * 1.5, 7, 22);
    const lit: V3 = [
      s.target[0],
      Math.max(s.floor, s.target[1] * 0.75),
      s.target[2],
    ];
    const from: V3 = [
      lit[0] + SUN[0] * 40,
      lit[1] + SUN[1] * 40,
      lit[2] + SUN[2] * 40,
    ];
    const sunView = mulMat(
      // prettier-ignore
      new Float32Array([1 / reach, 0, 0, 0, 0, 1 / reach, 0, 0, 0, 0, -2 / 80, 0, 0, 0, -1, 1]),
      lookAt(from, lit),
    );

    const bind = (
      pr: Program,
      vp: Float32Array,
      w: number,
      h: number,
      clip: number,
    ) => {
      gl.useProgram(pr.p);
      const n = pr.u;
      gl.uniformMatrix4fv(n.VP, false, vp);
      gl.uniform3fv(n.eye, s.eye);
      gl.uniform4f(n.look, s.day, s.fog, s.time, s.floor);
      gl.uniform4f(n.frame, 1 / w, 1 / h, s.glow[0], s.glow[1]);
      if (n.pxk) gl.uniform1f(n.pxk, (2 * s.tan) / h);
      if (n.clip) gl.uniform1f(n.clip, clip);
      if (n.SM) {
        gl.uniformMatrix4fv(n.SM, false, sunView);
        gl.uniform3fv(n.sun, SUN);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, shadowMap);
        gl.uniform1i(n.sh, 1);
        gl.activeTexture(gl.TEXTURE0);
      }
    };
    const draw = (m: typeof blades, glass = false, skip = 1) => {
      const n = glass ? m.glasses : Math.ceil(m.solids / skip);
      if (!n) return;
      gl.bindVertexArray(m.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.buffer);
      const first = glass ? m.solids * STRIDE * 4 : 0;
      for (let l = 0; l < 6; l++)
        gl.vertexAttribPointer(
          2 + l,
          4,
          gl.FLOAT,
          false,
          STRIDE * 4 * skip,
          first + l * 16,
        );
      gl.drawElementsInstanced(gl.TRIANGLES, m.points, gl.UNSIGNED_SHORT, 0, n);
    };
    const drawWord = (
      vp: Float32Array,
      w: number,
      h: number,
      word: Word,
      rect: Rect,
      origin: Rect,
      mode: 1 | 2,
      alpha: number,
    ) => {
      bind(programs.word, vp, w, h, 0);
      const n = programs.word.u;
      gl.bindTexture(gl.TEXTURE_2D, word.texture);
      gl.uniform1i(n.tx, 0);
      gl.uniform4fv(n.rect, rect);
      gl.uniform4fv(n.org, origin);
      gl.uniform1f(n.mode, mode);
      gl.uniform1f(n.al, alpha);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.disable(gl.CULL_FACE);
      strip();
      gl.enable(gl.CULL_FACE);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    };

    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.enable(gl.CULL_FACE);

    /* shadows */
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFrame);
    gl.viewport(0, 0, SHADOW, SHADOW);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(programs.shadow.p);
    gl.uniformMatrix4fv(programs.shadow.u.VP, false, sunView);
    gl.uniform1f(programs.shadow.u.pxk, 0);
    draw(blades);

    const scene = (
      vp: Float32Array,
      w: number,
      h: number,
      clip: number,
      mirrored: boolean,
    ) => {
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);
      bind(programs.backdrop, vp, w, h, clip);
      gl.uniform1f(programs.backdrop.u.mode, 0);
      strip();
      if (!mirrored) {
        gl.enable(gl.DEPTH_TEST);
        bind(programs.floor, vp, w, h, clip);
        gl.bindTexture(gl.TEXTURE_2D, mirror.texture);
        gl.uniform1i(programs.floor.u.refl, 0);
        const feet = new Float32Array(FEET * 4);
        s.ground.slice(0, FEET).forEach((f, i) => feet.set(f, i * 4));
        gl.uniform4fv(programs.floor.u["foot[0]"], feet);
        gl.disable(gl.CULL_FACE);
        strip();
        gl.enable(gl.CULL_FACE);
        gl.disable(gl.DEPTH_TEST);
        for (const f of s.flat)
          drawWord(vp, w, h, f.word, f.rect, [0, 0, 0, 0], 1, f.alpha * 0.92);
      }
      gl.enable(gl.DEPTH_TEST);
      gl.frontFace(mirrored ? gl.CW : gl.CCW);
      bind(programs.blade, vp, w, h, clip);
      draw(
        blades,
        false,
        mirrored ? 2 : 1,
      ); /* the reflection is soft: every second blade is enough */
      if (blocks.solids) {
        bind(programs.light, vp, w, h, clip);
        /* a person has no edges of their own: let the samples round them off */
        gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
        draw(blocks);
        gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      }
      if (s.wall) {
        /* the word stands on the floor and rises with its section */
        const { word, cap, x, alpha } = s.wall;
        const foot = s.floor - 0.06 * cap - (1 - alpha) * cap * 0.6;
        drawWord(
          vp,
          w,
          h,
          word,
          [0, 0, (word.w * cap) / 2, (word.h * cap) / 2],
          [x, foot, -2.4, 0],
          2,
          alpha *
            (mirrored
              ? 0.38
              : 0.95) /* its reflection stays quieter than the text laid over it */,
        );
      }
      if (blades.glasses) {
        bind(programs.blade, vp, w, h, clip);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        gl.cullFace(gl.FRONT);
        draw(blades, true);
        gl.cullFace(gl.BACK);
        draw(blades, true);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
      gl.frontFace(gl.CCW);
    };

    /* the same scene upside down, for the polished floor */
    // prettier-ignore
    const flip = new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 2 * s.floor, 0, 1]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, mirror.frame);
    gl.viewport(0, 0, mirror.w, mirror.h);
    scene(mulMat(view, flip), mirror.w, mirror.h, s.floor - 0.02, true);
    gl.bindTexture(gl.TEXTURE_2D, mirror.texture);
    gl.generateMipmap(gl.TEXTURE_2D);

    gl.bindFramebuffer(gl.FRAMEBUFFER, smooth.frame);
    gl.viewport(0, 0, main.w, main.h);
    scene(view, main.w, main.h, -99, false);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, smooth.frame);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, main.frame);
    // prettier-ignore
    gl.blitFramebuffer(0, 0, main.w, main.h, 0, 0, main.w, main.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [
      gl.COLOR_ATTACHMENT0,
      gl.DEPTH_ATTACHMENT,
    ]);

    /* light spills over: halve the picture five times, then add it back up */
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    const { down, up, finish } = programs;
    gl.useProgram(down.p);
    gl.uniform1i(down.u.a, 0);
    let source: Target = main;
    blooms.forEach((b, k) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.frame);
      gl.viewport(0, 0, b.w, b.h);
      gl.bindTexture(gl.TEXTURE_2D, source.texture);
      const step = k ? 0.75 : 0.5;
      gl.uniform4f(
        down.u.k,
        step / source.w,
        step / source.h,
        k ? 0 : lerp(0.42, 1.5, s.day),
        0,
      );
      strip();
      source = b;
    });
    gl.useProgram(up.p);
    gl.uniform1i(up.u.a, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    for (let k = blooms.length - 1; k > 0; k--) {
      const small = blooms[k];
      const large = blooms[k - 1];
      gl.bindFramebuffer(gl.FRAMEBUFFER, large.frame);
      gl.viewport(0, 0, large.w, large.h);
      gl.bindTexture(gl.TEXTURE_2D, small.texture);
      gl.uniform4f(up.u.k, 1 / small.w, 1 / small.h, 0.86, 0);
      strip();
    }
    gl.disable(gl.BLEND);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, HH);
    gl.useProgram(finish.p);
    gl.uniform1i(finish.u.a, 0);
    gl.uniform1i(finish.u.b, 2);
    gl.uniform4f(finish.u.k, lerp(0.1, 0.05, s.day), s.day, s.grain, 0);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, blooms[0].texture);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, main.texture);
    strip();
  }

  return {
    ready,
    resize,
    reshape,
    begin,
    render,
    matrixOf,
    blocks,
    blades,
    get aspect() {
      return W / HH;
    },
  };
}
