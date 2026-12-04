// Post for «Jimmy erklärt: Inflation» (3D) — the Brick Toy look at a price this machine can pay.
// Same chain as core/three/post.js (scene → GTAO → physical depth of field → bloom → grade → tone map),
// but the scene is rendered at SSAA× and the expensive passes run at output resolution:
//   scene  SSAA× (2160×3840)  → box-downsampled to 1× while the CoC is packed into alpha
//   GTAO   1×                 (its own normal/depth render, 4× cheaper than at 2×)
//   DoF    1×, spiral gather  (CoC ∝ |1/focus − 1/z|, physical)
//   bloom  ¼×                 (only the cyan price gun is ever over threshold)
// On software WebGL that is ~4× faster than the 2× chain and the difference on screen is a hair of
// bokeh resolution: the supersampling that the style asks for (thin stud edges, bevel highlights) is kept.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

const cocShader = {
  uniforms: { tColor: { value: null }, tDepth: { value: null }, tAO: { value: null }, aoAmt: { value: .9 },
    focus: { value: 30 }, aper: { value: 4 }, maxCoc: { value: 16 }, near: { value: .5 }, far: { value: 3000 } },
  vertexShader: VERT,
  fragmentShader: `
    #include <packing>
    varying vec2 vUv; uniform sampler2D tColor, tDepth, tAO; uniform float aoAmt, focus, aper, maxCoc, near, far;
    void main(){
      float d = texture2D(tDepth, vUv).x;
      float z = -perspectiveDepthToViewZ(d, near, far);
      float c = clamp(aper * (1.0/focus - 1.0/z), -maxCoc, maxCoc);
      vec3 col = texture2D(tColor, vUv).rgb;
      if (aoAmt > 0.) col *= mix(1., pow(texture2D(tAO, vUv).r, 1.6), aoAmt);
      gl_FragColor = vec4(col, c);
    }`
};
const gatherShader = {
  uniforms: { tIn: { value: null }, res: { value: new THREE.Vector2(1080, 1920) }, maxCoc: { value: 16 } },
  vertexShader: VERT,
  fragmentShader: `
    varying vec2 vUv; uniform sampler2D tIn; uniform vec2 res; uniform float maxCoc;
    void main(){
      vec4 c0 = texture2D(tIn, vUv); float a0 = abs(c0.a);
      if (maxCoc < .5) { gl_FragColor = vec4(c0.rgb, 1.); return; }
      vec3 acc = c0.rgb / (a0*a0 + 1.); float wsum = 1. / (a0*a0 + 1.);
      const int N = 40;
      for (int i = 0; i < N; i++) {
        float r = maxCoc * sqrt((float(i) + .5) / float(N));
        float th = float(i) * 2.39996;
        vec2 off = vec2(cos(th), sin(th)) * r / res;
        vec4 s = texture2D(tIn, vUv + off);
        float sa = abs(s.a);
        if (s.a > c0.a) sa = min(sa, max(a0, 0.));
        float w = smoothstep(r - 1.5, r + .5, sa) / (sa*sa + 1.);
        acc += s.rgb * w; wsum += w;
      }
      gl_FragColor = vec4(acc / wsum, 1.);
    }`
};
const brightShader = {
  uniforms: { tIn: { value: null }, thr: { value: 1.25 } },
  vertexShader: VERT,
  fragmentShader: `varying vec2 vUv; uniform sampler2D tIn; uniform float thr;
    void main(){ vec3 c = texture2D(tIn, vUv).rgb; float l = max(max(c.r, c.g), c.b);
      gl_FragColor = vec4(c * smoothstep(thr, thr + .6, l), 1.); }`
};
const blurShader = {
  uniforms: { tIn: { value: null }, dir: { value: new THREE.Vector2(1, 0) } },
  vertexShader: VERT,
  fragmentShader: `varying vec2 vUv; uniform sampler2D tIn; uniform vec2 dir;
    void main(){ vec3 s = texture2D(tIn, vUv).rgb * .2270270270;
      s += (texture2D(tIn, vUv + dir * 1.3846153846).rgb + texture2D(tIn, vUv - dir * 1.3846153846).rgb) * .3162162162;
      s += (texture2D(tIn, vUv + dir * 3.2307692308).rgb + texture2D(tIn, vUv - dir * 3.2307692308).rgb) * .0702702703;
      gl_FragColor = vec4(s, 1.); }`
};
// grade + vignette + Neutral tone mapping, straight to the canvas
const outShader = {
  uniforms: { tIn: { value: null }, tBloom: { value: null }, bloom: { value: .16 },
    amt: { value: .36 }, fade: { value: 1 }, warm: { value: -.35 }, contrast: { value: .26 }, sat: { value: 1.1 }, exposure: { value: 1 } },
  vertexShader: VERT,
  fragmentShader: `
    varying vec2 vUv; uniform sampler2D tIn, tBloom; uniform float bloom, amt, fade, warm, contrast, sat, exposure;
    vec3 neutral(vec3 color){            // Khronos PBR Neutral, as three.js NeutralToneMapping
      const float StartCompression = 0.8 - 0.04;
      const float Desaturation = 0.15;
      float x = min(color.r, min(color.g, color.b));
      float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
      color -= offset;
      float peak = max(color.r, max(color.g, color.b));
      if (peak < StartCompression) return color;
      float d = 1. - StartCompression;
      float newPeak = 1. - d * d / (peak + d - StartCompression);
      color *= newPeak / peak;
      float g = 1. - 1. / (Desaturation * (peak - newPeak) + 1.);
      return mix(color, vec3(newPeak), g);
    }
    vec3 toSRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, 0.0031308), vec3(0.41666)) - 0.055, step(0.0031308, c)); }
    void main(){
      vec3 c = texture2D(tIn, vUv).rgb + texture2D(tBloom, vUv).rgb * bloom;
      c *= exposure;
      vec2 dd = vUv - .5; dd.x *= 1.25;
      c *= (1. - amt * smoothstep(.25, .85, length(dd))) * fade;
      c *= mix(vec3(1.), vec3(1.06, 1., .9), warm);
      float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, sat);
      c = c * (1. + contrast) / (1. + contrast * c / (c + .6));
      c = neutral(c);
      gl_FragColor = vec4(toSRGB(max(c, 0.)), 1.);
    }`
};

export function makePost3D(renderer, scene, camera, w, h, o = {}) {
  const S = o.ssaa ?? 2, W = w * S, H = h * S, bw = Math.max(2, Math.round(w / 4)), bh = Math.max(2, Math.round(h / 4));
  const rtHi = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(W, H, THREE.FloatType) });
  rtHi.texture.minFilter = rtHi.texture.magFilter = THREE.LinearFilter;
  const rtC = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType });
  const rtD = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType });
  const rtB = [0, 1].map(() => new THREE.WebGLRenderTarget(bw, bh, { type: THREE.HalfFloatType }));
  const ao = o.ao === false ? null : new GTAOPass(scene, camera, w, h);
  if (ao) {
    ao.output = GTAOPass.OUTPUT.Off;
    ao.updateGtaoMaterial({ radius: o.aoRadius ?? 3.5, distanceExponent: 1.2, thickness: o.aoThickness ?? 3, scale: o.aoScale ?? 2.5, distanceFallOff: .6, samples: o.aoSamples ?? 12 });
    ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 12 });
  }
  const coc = new FullScreenQuad(new THREE.ShaderMaterial(cocShader));
  const gat = new FullScreenQuad(new THREE.ShaderMaterial(gatherShader));
  const bri = new FullScreenQuad(new THREE.ShaderMaterial(brightShader));
  const blu = new FullScreenQuad(new THREE.ShaderMaterial(blurShader));
  const fin = new FullScreenQuad(new THREE.ShaderMaterial(outShader));
  gat.material.uniforms.res.value.set(w, h);
  const P = {
    focus: 30, aper: 4, maxCoc: 16, aoAmt: o.aoAmt ?? .9, exposure: 1, grade: fin.material.uniforms,
    render() {
      renderer.setRenderTarget(rtHi); renderer.clear(); renderer.render(scene, camera);
      if (ao && P.aoAmt > 0) ao.render(renderer, null, null);
      const u = coc.material.uniforms;
      u.tColor.value = rtHi.texture; u.tDepth.value = rtHi.depthTexture;
      u.focus.value = P.focus; u.aper.value = P.aper; u.maxCoc.value = P.maxCoc;
      u.near.value = camera.near; u.far.value = camera.far;
      u.tAO.value = ao ? ao.gtaoMap : null; u.aoAmt.value = ao ? P.aoAmt : 0;
      renderer.setRenderTarget(rtC); coc.render(renderer);
      const g = gat.material.uniforms; g.tIn.value = rtC.texture; g.maxCoc.value = P.maxCoc;
      renderer.setRenderTarget(rtD); gat.render(renderer);
      bri.material.uniforms.tIn.value = rtD.texture;
      renderer.setRenderTarget(rtB[0]); bri.render(renderer);
      blu.material.uniforms.tIn.value = rtB[0].texture; blu.material.uniforms.dir.value.set(1 / bw, 0);
      renderer.setRenderTarget(rtB[1]); blu.render(renderer);
      blu.material.uniforms.tIn.value = rtB[1].texture; blu.material.uniforms.dir.value.set(0, 1 / bh);
      renderer.setRenderTarget(rtB[0]); blu.render(renderer);
      const f = fin.material.uniforms; f.tIn.value = rtD.texture; f.tBloom.value = rtB[0].texture; f.exposure.value = P.exposure;
      renderer.setRenderTarget(null); fin.render(renderer);
    }
  };
  return P;
}
