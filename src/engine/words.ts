// THINK, LEARN and BUILD as textures, with a gap where the monument stands in
// for a letter. All measures are in cap heights.

export type Word = {
  texture: WebGLTexture;
  w: number;
  h: number;
  /** middle of the gap, from the left and from the bottom */
  gapX: number;
  gapY: number;
};
type Piece = string | { gap: number };

function drawWord(
  gl: WebGL2RenderingContext,
  family: string,
  rows: Piece[][],
  weight: number,
  old?: Word,
): Word {
  const LEAD = 1.15;
  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d")!;
  const font = `${weight} ${rows.length > 1 ? 300 : 420}px ${family}`;
  pen.font = font;
  const cap = pen.measureText("H").actualBoundingBoxAscent;

  /* letters are set by their ink, not by their boxes */
  const lines = rows.map((row) => {
    let w = 0;
    let gap: number | undefined;
    const letters: [string, number][] = [];
    for (const piece of row) {
      if (typeof piece !== "string") {
        gap = w + (piece.gap * cap) / 2;
        w += piece.gap * cap;
        continue;
      }
      for (const letter of piece) {
        const m = pen.measureText(letter);
        w += m.actualBoundingBoxLeft;
        letters.push([letter, w]);
        w += m.actualBoundingBoxRight + cap * 0.08;
      }
    }
    if (typeof row.at(-1) === "string") w -= cap * 0.08;
    return { w, gap, letters };
  });
  const width = Math.max(...lines.map((l) => l.w));
  const word = {
    w: (width + 8) / cap,
    h: 1.12 + (rows.length - 1) * LEAD,
    gapX: 0,
    gapY: 0,
  };
  canvas.width = Math.ceil(width) + 8;
  canvas.height = Math.ceil(cap * word.h);
  pen.font = font; /* sizing a canvas resets it */
  pen.fillStyle = "#fff";
  lines.forEach((line, i) => {
    const left = 4 + (width - line.w) / 2;
    const base = cap * (1.06 + i * LEAD);
    line.letters.forEach(([letter, x]) => pen.fillText(letter, left + x, base));
    if (line.gap !== undefined) {
      word.gapX = (left + line.gap) / cap;
      word.gapY = word.h - 1.06 - i * LEAD + 0.5;
    }
  });

  const texture = old?.texture ?? gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return { ...word, texture };
}

export type Words = { think: Word; learn: Word; build: Word };

/** An upright phone stacks the letters into a poster. */
export function drawWords(
  gl: WebGL2RenderingContext,
  family: string,
  upright: boolean,
  old?: Words,
): Words {
  return {
    think: drawWord(gl, family, upright ? [["THI"], ["NK"]] : [["THINK"]], 300, old?.think),
    learn: drawWord(
      gl,
      family,
      upright ? [["LE"], [{ gap: 1.03 }], ["RN"]] : [["LE", { gap: 1.2 }, "RN"]],
      330,
      old?.learn,
    ),
    build: drawWord(gl, family, [["BU", { gap: upright ? 1 : 0.62 }, "LD"]], 330, old?.build),
  };
}

/** The word is drawn in the page's own typeface, so that has to be here first. */
export const wordFont = (family: string) =>
  Promise.race([
    Promise.all([300, 330].map((w) => document.fonts.load(`${w} 100px ${family}`, "THINKLEARBUD"))),
    new Promise((done) => setTimeout(done, 2500)),
  ]);
