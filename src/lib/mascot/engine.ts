import { PANSY_FIGURES, type PansyFigureName } from "@/config/pansyPoses";
import { placeFace, placeFigure } from "@/lib/mascot/layout";

/**
 * Brings Pansy's still pictures to life. One hidden WebGL canvas bends the picture (head, eyes, arms, breathing) and the
 * result is copied to each Pansy on the page, so many can move at once. Nothing runs while none are on screen.
 * Without WebGL, or with reduced motion on, the still pictures stay.
 */

const VS = "attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}";
const FS = `precision highp float;varying vec2 v;uniform sampler2D s,k;
uniform vec2 Z,look,neck,turn;uniform vec4 eL,iL,eR,iR,head;uniform float tilt,nod,breath,sway,lidL,lidR,joy,arms,armL,armR;
float off(float a,float b,float x){return 1.-smoothstep(a,b,x);}
vec2 rot(vec2 d,float a){float k=cos(a),n=sin(a);return vec2(k*d.x+n*d.y,k*d.y-n*d.x);}
vec4 tx(vec2 p){vec2 u=p/Z;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec4(0.);vec4 c=texture2D(s,u);return c;}
// The arms mask marks her forearms in the waving picture: red for one, green for the other. The step softens the elbow.
float inL(vec2 p){return texture2D(k,p/Z).r*smoothstep(-2.,2.,dot(p-vec2(166.,356.),vec2(-.652,-.758)));}
float inR(vec2 p){return texture2D(k,p/Z).g*smoothstep(-2.,2.,dot(p-vec2(449.,422.),vec2(.842,-.537)));}
vec4 eye(vec4 c,vec2 q,vec4 o,vec4 i,float lid){
 vec2 l=rot(q-o.xy,tilt)/o.zw;float d=length(l);if(d>1.15)return c;
 float open=off(.9,1.,d),moved=smoothstep(.2,1.,length(look));
 vec2 w=q-look,li=rot(w-i.xy,tilt)/i.zw;
 vec3 white=mix(vec3(.78,.74,.76),vec3(.96,.94,.93),smoothstep(-1.,.1,l.y));
 c.rgb=mix(c.rgb,mix(white,tx(w).rgb,off(.95,1.08,length(li))),open*moved);
 float m=off(.98,1.07,d);vec3 skin=mix(vec3(.93,.72,.47),vec3(.975,.81,.62),l.y*.5+.5),line=vec3(.17,.08,.1);
 float e=mix(-1.3,.55,lid)-.3*lid*l.x*l.x;
 c.rgb=mix(c.rgb,skin,m*off(e-.05,e+.05,l.y)*step(.01,lid));
 c.rgb=mix(c.rgb,line,m*off(.05,.13,abs(l.y-e))*step(.01,lid));
 float h=mix(1.3,-.12,joy)+.55*joy*l.x*l.x;
 c.rgb=mix(c.rgb,vec3(.976,.818,.645),m*smoothstep(h-.05,h+.05,l.y)*step(.01,joy));
 c.rgb=mix(c.rgb,line,m*off(.06,.15,abs(l.y-h))*step(.01,joy));
 return c;}
void main(){vec2 p=v*Z,q=p;
 vec2 d=(p-head.xy)/head.zw;float r=length(d),m=off(1.,1.5,r)*off(neck.y-15.,neck.y+45.,p.y);
 q+=(rot(p-neck,nod)-(p-neck))*m;
 q-=turn*(off(.1,1.1,length((q-head.xy)/head.zw))*.75+.25)*m;
 q.y+=breath*smoothstep(neck.y-30.,neck.y+60.,p.y)*off(Z.y*.72,Z.y*.94,p.y);
 q.x+=sway*sin(p.y*.016)*smoothstep(Z.y*.48,Z.y*.64,p.y)*off(Z.y*.72,Z.y*.86,p.y);
 vec4 c=tx(q);
 if(arms>.5){
  // Keep a little of each forearm under the join so no gap opens at the elbow.
  c*=1.-texture2D(k,q/Z).r*smoothstep(7.,11.,dot(q-vec2(166.,356.),vec2(-.652,-.758)));
  c*=1.-texture2D(k,q/Z).g*smoothstep(7.,11.,dot(q-vec2(449.,422.),vec2(.842,-.537)));
  vec2 a=vec2(166.,356.)+rot(p-vec2(166.,356.),armL),b=vec2(449.,422.)+rot(p-vec2(449.,422.),armR);
  vec4 x=tx(a)*inL(a),y=tx(b)*inR(b);c=x+c*(1.-x.a);c=y+c*(1.-y.a);}
 if(c.a>.5){c=eye(c,q,eL,iL,lidL);c=eye(c,q,eR,iR,lidR);}
 gl_FragColor=c;}`;

const UNIFORMS = ["Z", "look", "neck", "turn", "eL", "iL", "eR", "iR", "head", "tilt", "nod", "breath", "sway", "lidL", "lidR", "joy", "arms", "armL", "armR", "k"] as const;

type Move = "look" | "tilt" | "hop" | "shimmy" | "wink" | "wave" | "doze" | "cheer" | "giggle";
const LENGTH: Record<Move, number> = { look: 2.6, tilt: 1.8, hop: 0.9, shimmy: 1.8, wink: 0.9, wave: 2.2, doze: 5, cheer: 2.6, giggle: 1.1 };

interface Petal { x: number; y: number; vx: number; vy: number; a: number; va: number; r: number; color: string; life: number }

interface Actor {
  box: HTMLElement;
  img: HTMLImageElement;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  figure: PansyFigureName;
  round: boolean;
  visible: boolean;
  cheerFirst: boolean;
  move: Move | null;
  start: number;
  next: number;
  blink: number;
  phase: number;
  look: [number, number];
  petals: Petal[];
  shown: boolean;
}

const PETALS = ["#7B4FC0", "#F7CF46", "#EFE3DA", "#3FA7A5", "#9A74D8"];
const FOLLOW_MS = 3500;
const DOZE_AFTER = 24;

const actors = new Set<Actor>();
let gl: WebGLRenderingContext | null = null;
let surface: HTMLCanvasElement | null = null;
let dead = false;
let armsReady = false;
let at: Partial<Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>> = {};
const textures = new Map<PansyFigureName, WebGLTexture>();
let finger: { x: number; y: number; at: number } | null = null;
let touchedAt = 0;
let raf = 0;
let last = 0;
let odd = false;
let listening = false;

const SURFACE_W = 800;
const SURFACE_H = 880;

function setup(): boolean {
  if (gl) return true;
  if (dead) return false;
  surface = document.createElement("canvas");
  surface.width = SURFACE_W;
  surface.height = SURFACE_H;
  const g = surface.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!g) {
    dead = true;
    return false;
  }
  const program = g.createProgram()!;
  for (const [kind, source] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]] as const) {
    const shader = g.createShader(kind)!;
    g.shaderSource(shader, source);
    g.compileShader(shader);
    g.attachShader(program, shader);
  }
  g.linkProgram(program);
  if (!g.getProgramParameter(program, g.LINK_STATUS)) {
    dead = true;
    return false;
  }
  g.useProgram(program);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
  const a = g.getAttribLocation(program, "a");
  g.enableVertexAttribArray(a);
  g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  at = {};
  for (const name of UNIFORMS) at[name] = g.getUniformLocation(program, name);
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  surface.addEventListener("webglcontextlost", () => {
    // Go back to the still pictures for the rest of this visit.
    dead = true;
    gl = null;
    cancelAnimationFrame(raf);
    raf = 0;
    for (const actor of actors) still(actor);
  });
  gl = g;
  g.uniform1i(at.k!, 1);
  const mask = new Image();
  mask.onload = () => {
    if (gl !== g) return;
    g.activeTexture(g.TEXTURE1);
    upload(g, mask);
    g.activeTexture(g.TEXTURE0);
    armsReady = true;
  };
  mask.src = "/pansy/pansy-wave-arms.webp";
  return true;
}

function upload(g: WebGLRenderingContext, image: HTMLImageElement): WebGLTexture {
  const t = g.createTexture()!;
  g.bindTexture(g.TEXTURE_2D, t);
  for (const [name, value] of [
    [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE],
    [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE],
    [g.TEXTURE_MIN_FILTER, g.LINEAR],
    [g.TEXTURE_MAG_FILTER, g.LINEAR],
  ])
    g.texParameteri(g.TEXTURE_2D, name, value);
  g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, image);
  return t;
}

function still(actor: Actor) {
  actor.canvas.style.opacity = "0";
  actor.img.style.opacity = "1";
  actor.shown = false;
}

function texture(actor: Actor): boolean {
  if (textures.has(actor.figure)) return true;
  if (!gl || !actor.img.complete || !actor.img.naturalWidth) return false;
  let t: WebGLTexture;
  try {
    t = upload(gl, actor.img);
  } catch {
    return false;
  }
  textures.set(actor.figure, t);
  return true;
}

const now = () => performance.now() / 1000;
const pulse = (x: number) => (x > 0 && x < 1 ? Math.sin(x * Math.PI) : 0);
const ease = (x: number) => Math.max(0, Math.min(1, x)) ** 2 * (3 - 2 * Math.max(0, Math.min(1, x)));
/** Up over the first part, held, then down again. */
const hold = (x: number, edge = 0.2) => ease(x / edge) * ease((1 - x) / edge);

function play(actor: Actor, move: Move) {
  actor.move = move;
  actor.start = now();
  if (move === "cheer" && !actor.round) {
    const w = actor.box.clientWidth;
    for (let i = 0; i < 18; i++)
      actor.petals.push({
        x: w * (0.5 + (Math.random() - 0.5) * 0.4), y: w * 0.45, vx: (Math.random() - 0.5) * w * 1.35, vy: -w * (0.7 + Math.random() * 1),
        a: Math.random() * 6, va: (Math.random() - 0.5) * 9, r: w * (0.022 + Math.random() * 0.026), color: PETALS[i % PETALS.length], life: 1.5 + Math.random() * 0.9,
      });
  }
}

function idle(actor: Actor, t: number) {
  if (t < actor.next || actor.move) return;
  actor.next = t + 4 + Math.random() * 4.5;
  if (t - touchedAt > DOZE_AFTER && Math.random() < 0.35) return play(actor, "doze");
  const moves: Move[] = ["look", "tilt", "hop", "shimmy", "wink"];
  if (PANSY_FIGURES[actor.figure].arms) moves.push("wave", "wave");
  play(actor, moves[Math.floor(Math.random() * moves.length)]);
}

function draw(actor: Actor, t: number, dt: number) {
  if (!gl || !surface || !texture(actor)) return;
  const f = PANSY_FIGURES[actor.figure];
  const bw = actor.box.clientWidth;
  const bh = actor.box.clientHeight;
  if (!bw || !bh) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const margin = actor.round ? 0 : Math.round(bw * 0.22);
  const cw = Math.round((bw + margin * 2) * ratio);
  const ch = Math.round((bh + margin * 2) * ratio);
  if (actor.canvas.width !== cw || actor.canvas.height !== ch) {
    actor.canvas.width = cw;
    actor.canvas.height = ch;
    Object.assign(actor.canvas.style, { left: `${-margin}px`, top: `${-margin}px`, width: `${bw + margin * 2}px`, height: `${bh + margin * 2}px` });
  }
  const place = actor.round ? placeFace(actor.figure, bw) : placeFigure(actor.figure, bw, bh);

  // Where she is looking: a finger or mouse first, otherwise a slow wander.
  let gx = Math.sin(t * 0.6 + actor.phase) * 0.28;
  let gy = Math.sin(t * 0.37 + actor.phase) * 0.16;
  const following = finger && performance.now() - finger.at < FOLLOW_MS;
  if (following && finger) {
    const b = actor.box.getBoundingClientRect();
    const dx = finger.x - (b.left + place.x + f.face[0] * place.scale);
    const dy = finger.y - (b.top + place.y + f.face[1] * place.scale);
    const n = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, n / Math.max(70, bw * 0.7));
    gx = (dx / n) * k;
    gy = (dy / n) * k;
  }

  let nod = Math.sin(t * 0.9 + actor.phase) * 0.012;
  let lean = Math.sin(t * 1.1 + actor.phase) * 0.008;
  let jump = 0;
  let squash = 0;
  let joy = 0;
  let armL = Math.sin(t * 1.3 + actor.phase) * 0.05;
  let armR = -Math.sin(t * 1.15 + actor.phase) * 0.05;
  let sway = Math.sin(t * 1.6 + actor.phase) * 2;
  // A quick blink, sometimes two in a row.
  if (t > actor.blink + 0.22) actor.blink = t + (Math.random() < 0.18 ? 0.12 : 2.2 + Math.random() * 3);
  let lidL = Math.min(1, pulse((t - actor.blink) / 0.2) * 1.25);
  let lidR = lidL;

  if (actor.move) {
    const x = (t - actor.start) / LENGTH[actor.move];
    if (x >= 1) actor.move = null;
    else if (actor.move === "look") {
      if (!following) {
        gx = Math.sin(x * Math.PI * 2) * 1;
        gy = -0.25 * hold(x);
      }
    } else if (actor.move === "tilt") nod += 0.13 * hold(x, 0.3) * (actor.phase > 3 ? 1 : -1);
    else if (actor.move === "hop") {
      jump = pulse((x - 0.2) / 0.55) * 0.07;
      squash = pulse(x / 0.24) * 0.05 + pulse((x - 0.72) / 0.28) * 0.05 - jump * 0.35;
    } else if (actor.move === "shimmy") {
      lean += Math.sin(x * Math.PI * 6) * 0.045 * hold(x);
      sway += Math.sin(x * Math.PI * 6 - 0.8) * 9 * hold(x);
      nod -= Math.sin(x * Math.PI * 6) * 0.05 * hold(x);
    } else if (actor.move === "wink") {
      lidR = Math.max(lidR, hold(x, 0.25));
      nod += 0.07 * hold(x, 0.3);
    } else if (actor.move === "wave") {
      armL += (-0.1 + Math.sin(x * Math.PI * 7) * 0.26) * hold(x, 0.18);
      nod -= 0.05 * hold(x);
    } else if (actor.move === "doze") {
      const s = x < 0.8 ? ease(x / 0.35) : 1 - ease((x - 0.8) / 0.06);
      lidL = lidR = Math.max(lidL, s);
      nod += s * (0.09 + Math.sin(t * 1.4) * 0.03);
      gx *= 1 - s;
      gy *= 1 - s;
      jump = pulse((x - 0.82) / 0.14) * 0.035;
    } else if (actor.move === "giggle") {
      joy = hold(x, 0.18);
      jump = Math.abs(Math.sin(x * Math.PI * 3)) * 0.022 * hold(x);
      nod += Math.sin(x * Math.PI * 8) * 0.035 * hold(x);
      armL += Math.sin(x * Math.PI * 8) * 0.12 * hold(x);
      armR -= Math.sin(x * Math.PI * 8) * 0.12 * hold(x);
    } else if (actor.move === "cheer") {
      const hop = (x * 3) % 1;
      jump = pulse((hop - 0.12) / 0.72) * 0.13 * (1 - x * 0.45);
      squash = (pulse(hop / 0.2) + pulse((hop - 0.84) / 0.16)) * 0.055 - jump * 0.3;
      joy = hold(x, 0.1);
      lean += Math.sin(x * Math.PI * 6) * 0.05 * hold(x);
      armL += Math.sin(x * Math.PI * 12) * 0.22 * hold(x);
      armR -= Math.sin(x * Math.PI * 12 + 0.6) * 0.22 * hold(x);
      sway += Math.sin(x * Math.PI * 9) * 8 * hold(x);
    }
  }

  const k = 1 - Math.exp(-dt * (following ? 11 : 5));
  actor.look[0] += (gx - actor.look[0]) * k;
  actor.look[1] += (gy - actor.look[1]) * k;
  const [lx, ly] = actor.look;

  // Bend the picture on the hidden canvas, only as large as this copy needs.
  const w = Math.min(SURFACE_W, Math.max(1, Math.round(f.width * place.scale * ratio)));
  const h = Math.min(SURFACE_H, Math.max(1, Math.round(f.height * place.scale * ratio)));
  gl.viewport(0, SURFACE_H - h, w, h);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.bindTexture(gl.TEXTURE_2D, textures.get(actor.figure)!);
  const [L, R] = f.eyes;
  gl.uniform2f(at.Z!, f.width, f.height);
  gl.uniform4f(at.eL!, L[0], L[1], L[2], L[3]);
  gl.uniform4f(at.iL!, L[4], L[5], L[6], L[7]);
  gl.uniform4f(at.eR!, R[0], R[1], R[2], R[3]);
  gl.uniform4f(at.iR!, R[4], R[5], R[6], R[7]);
  gl.uniform4f(at.head!, f.head[0], f.head[1], f.head[2], f.head[3]);
  gl.uniform2f(at.neck!, f.neck[0], f.neck[1]);
  gl.uniform1f(at.tilt!, f.tilt);
  gl.uniform2f(at.look!, lx * 8.5, ly * 7);
  gl.uniform2f(at.turn!, lx * 15, ly * 10);
  gl.uniform1f(at.nod!, nod + lx * 0.045);
  gl.uniform1f(at.breath!, Math.sin(t * 1.9 + actor.phase) * 2.4);
  gl.uniform1f(at.sway!, sway);
  gl.uniform1f(at.lidL!, joy > 0.05 ? 0 : lidL);
  gl.uniform1f(at.lidR!, joy > 0.05 ? 0 : lidR);
  gl.uniform1f(at.joy!, joy);
  gl.uniform1f(at.arms!, f.arms && armsReady ? 1 : 0);
  gl.uniform1f(at.armL!, armL);
  gl.uniform1f(at.armR!, armR);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

  const c = actor.ctx;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, cw, ch);
  c.setTransform(ratio, 0, 0, ratio, margin * ratio, margin * ratio);
  c.save();
  if (!actor.round) {
    c.translate(bw / 2, bh);
    c.translate(0, -jump * bh);
    c.rotate(lean + lx * 0.02);
    c.scale(1 + squash, 1 - squash);
    c.translate(-bw / 2, -bh);
  } else c.translate(0, -jump * bh * 0.6);
  c.drawImage(surface, 0, 0, w, h, place.x, place.y, f.width * place.scale, f.height * place.scale);
  c.restore();

  actor.petals = actor.petals.filter((p) => (p.life -= dt) > 0);
  for (const p of actor.petals) {
    p.vy += bw * 3.2 * dt;
    p.vx *= 1 - dt * 1.4;
    if (p.vy > bw * 0.55) p.vy = bw * 0.55;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.a += p.va * dt;
    c.save();
    c.globalAlpha = Math.min(1, p.life * 2);
    c.translate(p.x, p.y);
    c.rotate(p.a);
    c.fillStyle = p.color;
    c.beginPath();
    c.ellipse(0, 0, p.r, p.r * 1.5 * (0.45 + 0.55 * Math.abs(Math.cos(p.a * 1.3))), 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  if (!actor.shown) {
    actor.shown = true;
    actor.canvas.style.opacity = "1";
    actor.img.style.opacity = "0";
  }
}

function frame(ms: number) {
  raf = requestAnimationFrame(frame);
  const t = ms / 1000;
  // Half speed is plenty while she is only breathing and looking around, and it is kinder to the battery.
  odd = !odd;
  const busy = (finger && ms - finger.at < FOLLOW_MS) || [...actors].some((a) => a.visible && (a.move || a.petals.length));
  if (!busy && odd) return;
  const dt = Math.min(0.06, Math.max(0, t - last));
  last = t;
  let drawn = 0;
  for (const actor of actors) {
    if (!actor.visible || ++drawn > 8) continue;
    if (actor.cheerFirst && textures.has(actor.figure)) {
      actor.cheerFirst = false;
      play(actor, "cheer");
    }
    idle(actor, t);
    draw(actor, t, dt);
  }
}

function wake() {
  const any = [...actors].some((a) => a.visible);
  if (any && !raf && !dead) {
    last = now();
    raf = requestAnimationFrame(frame);
  } else if (!any && raf) {
    cancelAnimationFrame(raf);
    raf = 0;
  }
}

const point = (x: number, y: number) => {
  finger = { x, y, at: performance.now() };
  touchedAt = now();
};
const onPointer = (e: PointerEvent) => point(e.clientX, e.clientY);
// Browsers stop sending pointer events once a touch becomes a scroll, so touches are followed directly too.
const onTouch = (e: TouchEvent) => {
  const touch = e.touches[0];
  if (touch) point(touch.clientX, touch.clientY);
};
const onDown = (e: PointerEvent) => {
  onPointer(e);
  for (const actor of actors) {
    if (!actor.visible) continue;
    const b = actor.box.getBoundingClientRect();
    if (e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom && actor.move !== "cheer")
      play(actor, Math.random() < 0.3 ? "hop" : "giggle");
  }
};
const onCheer = () => {
  for (const actor of actors) if (actor.visible) play(actor, "cheer");
};

export const CHEER_EVENT = "pansy:cheer";
/** Call this when someone reaches a goal. Every Pansy on screen celebrates and one pops up to cheer. */
export function cheerPansy() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(CHEER_EVENT));
}

function listen(on: boolean) {
  if (on === listening) return;
  listening = on;
  const act = on ? "addEventListener" : "removeEventListener";
  window[act]("pointermove", onPointer as EventListener, { passive: true });
  window[act]("pointerdown", onDown as EventListener, { passive: true });
  window[act]("touchmove", onTouch as EventListener, { passive: true });
  window[act](CHEER_EVENT, onCheer);
}

/** Start moving one Pansy. Returns the function that stops her. */
export function animatePansy(o: { box: HTMLElement; img: HTMLImageElement; canvas: HTMLCanvasElement; figure: PansyFigureName; round?: boolean; cheer?: boolean }): () => void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !setup()) return () => {};
  const ctx = o.canvas.getContext("2d");
  if (!ctx) return () => {};
  const t = now();
  const actor: Actor = {
    box: o.box, img: o.img, canvas: o.canvas, ctx, figure: o.figure, round: !!o.round, visible: false, cheerFirst: !!o.cheer, move: null, start: 0,
    next: t + 2 + Math.random() * 3, blink: t + 1 + Math.random() * 2, phase: Math.random() * 6.28, look: [0, 0], petals: [], shown: false,
  };
  actors.add(actor);
  if (actors.size === 1) touchedAt = t;
  listen(true);
  const io = new IntersectionObserver(([entry]) => {
    actor.visible = entry.isIntersecting;
    wake();
  });
  io.observe(o.box);
  return () => {
    io.disconnect();
    actors.delete(actor);
    still(actor);
    wake();
    if (!actors.size) listen(false);
  };
}
