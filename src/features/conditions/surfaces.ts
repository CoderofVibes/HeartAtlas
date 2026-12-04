import { BufferAttribute, Color } from "three";
import { CATALOG_BY_ID } from "../../data/catalog";
import type { Disease } from "../../data/types";
import { featureMaterial, type HeartModel } from "../../engine/model";
import { territory } from "./territory";
import { conditionPose } from "./pose";
import { conditionTints, treatment } from "./treatments";

const noise = `
  float tissueHash(vec3 p) {
    p = fract(p * vec3(.1031, .1030, .0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float tissueNoise(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    f = f*f*(3.-2.*f);
    vec4 lower = vec4(tissueHash(i), tissueHash(i+vec3(1,0,0)), tissueHash(i+vec3(0,1,0)), tissueHash(i+vec3(1,1,0)));
    i.z += 1.;
    vec4 upper = vec4(tissueHash(i), tissueHash(i+vec3(1,0,0)), tissueHash(i+vec3(0,1,0)), tissueHash(i+vec3(1,1,0)));
    vec4 z = mix(lower, upper, f.z);
    return mix(mix(z.x,z.y,f.x),mix(z.z,z.w,f.x),f.y);
  }`;

// Retain the parent's general change and apply a different landmark change in a soft local region.
// In anterior STEMI, for example, the hypokinetic apex still belongs to an infarcted LV.
export function decorateSurfaces(model: HeartModel, disease: Disease, tints: ReturnType<typeof conditionTints>) {
  const cleanup: (() => void)[] = [], time = { value: 0 };
  const region = territory(model.anatomy, disease);
  const pose = conditionPose(model,disease);
  model.setPose(pose);
  cleanup.push(() => model.setPose());
  let shimmer = false;
  for (const [id, tint] of tints) {
    const part = model.parts.get(id)!;
    const direct = disease.affected.find(e => e.structureId === id);
    const landmark = direct && disease.affected.find(e =>
      CATALOG_BY_ID[e.structureId].anchor?.structureId === id && e.change && e.change.type !== direct.change?.type);
    const regional = region.applied.has(id);
    const geometry = part.mesh.geometry;
    if (regional) {
      const weights = region.weights.get(id)!;
      const active = geometry.getAttribute("regionWeight") as BufferAttribute | undefined;
      if (active) { active.copyArray(weights.array); active.needsUpdate = true; }
      else geometry.setAttribute("regionWeight",weights.clone());
    }
    const deformed = pose.has(part);
    if (!tint.pattern && !landmark && !regional && !deformed) continue;
    shimmer ||= tint.pattern === "shimmer";
    const local = landmark && treatment(landmark);
    const center = landmark && model.anatomy.resolveAnchor(CATALOG_BY_ID[landmark.structureId].anchor!);
    for (const slot of ["physical", "simple", "ghost"] as const) {
      const { material, dispose } = featureMaterial(part, slot);
      const previous = material.onBeforeCompile, baseKey = material.customProgramCacheKey();
      material.customProgramCacheKey = () => ["tissue", baseKey, tint.pattern, !!local, regional, deformed].join("-");
      material.onBeforeCompile = (shader,renderer) => {
        previous.call(material,shader,renderer);
        shader.uniforms.shimmerTime = time;
        shader.uniforms.patternStrength = { value: tint.mix ?? 1 };
        shader.uniforms.regionalColor = { value: new Color(tint.color) };
        let pattern = regional ? "diffuseColor.rgb = mix(diffuseColor.rgb, regionalColor, tissueWeight * patternStrength);" : "";
        if (tint.pattern === "mottle") pattern += `float grain = tissueNoise(tissuePoint * 425.) * .72 + tissueNoise(tissuePoint * 2450.) * .28;
          diffuseColor.rgb *= mix(1., mix(.24,1.06,smoothstep(.33,.66,grain)), patternStrength*tissueWeight);`;
        if (tint.pattern === "shimmer") pattern += `diffuseColor.rgb += tissueWeight * patternStrength * vec3(.52,.37,.46)
          * smoothstep(.70,.92,tissueNoise(tissuePoint * 2850. + shimmerTime));`;
        let localUniforms = "";
        if (local && center) {
          shader.uniforms.localCenter = { value: center };
          shader.uniforms.localColor = { value: new Color(local.color) };
          shader.uniforms.localStrength = { value: local.mix };
          localUniforms = "uniform vec3 localCenter,localColor; uniform float localStrength;";
          pattern += "\ndiffuseColor.rgb = mix(diffuseColor.rgb,localColor,localStrength*tissueWeight*(1.-smoothstep(.007,.022,distance(tissuePoint,localCenter))));";
        }
        shader.vertexShader = `varying vec3 tissuePoint; varying float tissueWeight;
          ${regional ? "attribute float regionWeight;" : ""} ${deformed ? "attribute vec3 conditionOffset;" : ""}
          ` + shader.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
          tissuePoint = position; tissueWeight = ${regional ? "regionWeight" : "1."};
          ${deformed ? "transformed += conditionOffset;" : ""}`);
        shader.fragmentShader = "varying vec3 tissuePoint; varying float tissueWeight; uniform vec3 regionalColor; uniform float shimmerTime, patternStrength;\n" + localUniforms + noise + "\n" +
          shader.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n" + pattern);
      };
      cleanup.push(dispose);
    }
  }
  return { time, shimmer, dispose: () => cleanup.forEach(fn => fn()) };
}
