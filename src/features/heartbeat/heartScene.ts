import {
  BufferAttribute, CatmullRomCurve3, Group, Mesh, MeshBasicMaterial, TubeGeometry, Vector2, Vector3,
  type BufferGeometry, type Material, type WebGLProgramParametersWithUniforms,
} from "three";
import type { Disease } from "../../data/types";
import type { HeartEngine } from "../../engine/HeartEngine";
import { vec } from "../../engine/geometry";
import { featureMaterial, type HeartModel } from "../../engine/model";
import { conductionAt, DARK } from "./conduction";
import { weakness } from "./weakness";
import { displacePoint, displacementGLSL, pulseOffset, motionAxes, ENABLE_CARDIAC_MOTION } from "./displacement";
import type { RhythmModel } from "./rhythmModel";

const motionCache = new WeakMap<HeartModel, ReturnType<typeof motionAxes>>();

function extraPaths(model: HeartModel, rhythm: RhythmModel) {
  const { conduction } = rhythm.rhythm, p = model.anatomy.parts, paths: [string, Vector3[]][] = [];
  if (conduction.accessoryPathway) {
    const annulus = model.anatomy.resolveAnchor({ structureId: "mitral_valve", dir: [1, 0, 0] });
    paths.push(["accessory", [annulus.clone().lerp(p.left_cardiac_atrium.nearest(annulus.clone().add(vec(0.005, 0.012))), 0.9),
      annulus, p.left_ventricle.nearest(annulus.clone().add(vec(0.009, -0.014)))]]);
  }
  if (conduction.origin === "av-node-reentry" || conduction.origin === "atrial-reentry") {
    const flutter = conduction.origin === "atrial-reentry";
    const center = flutter ? p.tricuspid_valve.center : model.parts.get("atrioventricular_node")!.surface.center;
    const axis = p.tricuspid_valve.center.clone().sub(model.anatomy.apex).normalize();
    const x = vec().crossVectors(axis, vec(0, 0, 1)).normalize(), y = vec().crossVectors(axis, x);
    const loop = Array.from({ length: 33 }, (_, i) => {
      const angle = i / 32 * Math.PI * 2, direction = x.clone().multiplyScalar(Math.cos(angle)).addScaledVector(y, Math.sin(angle));
      return flutter ? model.anatomy.resolveAnchor({ structureId: "tricuspid_valve", dir: direction.toArray() })
        : center.clone().addScaledVector(direction, 0.0032);
    });
    paths.push([flutter ? "flutter" : "reentry", loop]);
  }
  return paths;
}

export function animateHeart(engine: HeartEngine, rhythm: RhythmModel, disease: Disease | undefined) {
  const model = engine.specimen!, p = model.anatomy.parts, cleanup: (() => void)[] = [];
  let axes = motionCache.get(model);
  if (!axes) { axes = motionAxes(model.anatomy); motionCache.set(model,axes); }
  const { groove, longAxis, length } = axes;
  const leftward = p.mitral_valve.center.clone().sub(p.tricuspid_valve.center).normalize();
  const weak = weakness(model,disease);
  const c = rhythm.rhythm.conduction;
  const uniforms = {
    groove: { value: groove }, longAxis: { value: longAxis }, axisLength: { value: length },
    atrialAxis: { value: axes.atrialAxis }, atrialLength: {value: axes.atrialLength}, apex: {value: axes.apex},
    leftward: { value: leftward }, phase: { value: vec() },
    chaos: { value: new Vector2(Number(c.origin === "atrial-chaotic"), Number(c.origin === "ventricular-chaotic")) },
    clockTime: { value: 0 }, ventricularAge: { value: -10 }, overlayOn: { value: 1 },
    lateral: { value: model.anatomy.resolveAnchor({ structureId: "mitral_valve", dir: [1, 0, 0] }) },
  };
  if (ENABLE_CARDIAC_MOTION) engine.setLabelDisplacement((point,id) => {
    const strength = 1 - 0.8 * weak.at(id,point);
    const phases = uniforms.phase.value, chaos = uniforms.chaos.value;
    return displacePoint(point, axes!, { atrial: phases.x, ventricular: phases.y,
      arterial: phases.z, chaoticAtria: chaos.x, chaoticVentricles: chaos.y }, strength, id);
  });
  const group = new Group();
  model.root.add(group);
  const paths = new Map<string, { value: number }>();
  function patch(material: Material, suffix: string, decorate?: (shader: WebGLProgramParametersWithUniforms) => void) {
    const original = material.onBeforeCompile, key = material.customProgramCacheKey;
    const originalKey = key.call(material);
    material.customProgramCacheKey = () => originalKey + "-pulse-" + suffix;
    material.onBeforeCompile = (shader, renderer) => {
      original.call(material, shader, renderer);
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = `uniform vec3 groove,apex,longAxis,atrialAxis,phase; uniform vec2 chaos;
        uniform float axisLength,atrialLength; varying vec3 atlasPoint;
        attribute float weakWeight, attachmentWeight, innerWeight; attribute vec3 rootPulse;
        ` + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\natlasPoint=position;\n" +
          (ENABLE_CARDIAC_MOTION ? displacementGLSL : ""));
      shader.fragmentShader = "varying vec3 atlasPoint; uniform float clockTime, ventricularAge, overlayOn;\n" + shader.fragmentShader;
      decorate?.(shader);
    };
    material.needsUpdate = true;
  }
  const ventricularOrigin = c.origin === "ventricular", vf = c.origin === "ventricular-chaotic", af = c.origin === "atrial-chaotic";
  const blockedSide = c.bundleBlock === "right_bundle_branch" ? "right_ventricle" : "left_ventricle";
  const spreadStart = c.bundleBlock ? rhythm.rhythm.qrsDuration / 1000 * 0.32 : c.accessoryPathway ? -0.014 : 0;
  for (const part of model.parts.values()) {
    const id = part.entry.id, ventricle = id === "left_ventricle" || id === "right_ventricle";
    const geometry = part.mesh.geometry;
    if (!geometry.hasAttribute("attachmentWeight")) {
      geometry.setAttribute("innerWeight",new BufferAttribute(Float32Array.from(part.surface.points,axes.inner),1));
      geometry.setAttribute("attachmentWeight",new BufferAttribute(Float32Array.from(part.surface.points, p => axes.weight(id,p)),1));
    }
    const weights = weak.attribute(id);
    const active = geometry.getAttribute("weakWeight") as BufferAttribute | undefined;
    if (!active || weak.isZero(active)) {
      geometry.setAttribute("weakWeight", weak.isZero(weights) ? weights : weights.clone());
    } else {
      active.array.set(weights.array.subarray(0,active.count));
      active.needsUpdate = true;
    }
    if (!geometry.hasAttribute("rootPulse")) {
      const offsets = new Float32Array(part.surface.points.length*3);
      if (axes.roots.has(part.entry.anchor?.structureId ?? id))
        part.surface.points.forEach((p,i) => pulseOffset(p,axes,id).toArray(offsets,i*3));
      geometry.setAttribute("rootPulse",new BufferAttribute(offsets,3));
    }
    if (part.entry.category === "conduction") {
      // Replace the resting fibers with the travelling band for this mode. Both obey the Layers control.
      part.mesh.visible = false;
      cleanup.push(() => { part.mesh.visible = true; });
      addPath(id, geometry);
      continue;
    }
    let spread = "";
    if ((vf && ventricle) || (af && id.includes("atrium")))
      spread = "0.28 * smoothstep(.6,1.,sin(dot(atlasPoint,vec3(820.,610.,744.))+clockTime*38.) * cos(atlasPoint.z*511.-clockTime*16.))";
    else if (ventricle && (ventricularOrigin || (c.bundleBlock && id === blockedSide) || (c.accessoryPathway && id === "left_ventricle"))) {
      const site = c.accessoryPathway ? "lateral" : "groove - 0.55 * axisLength * longAxis";
      spread = `0.72 * exp(-pow(abs(distance(atlasPoint, ${site}) - (ventricularAge - spreadStart) * 0.52) / 0.008, 2.))`;
    }
    for (const slot of ["simple", "physical", "ghost"] as const) {
      const { material, dispose } = featureMaterial(part, slot);
      cleanup.push(dispose);
      patch(material, spread, shader => {
        if (!spread) return;
        shader.uniforms.spreadStart = { value: spreadStart };
        shader.fragmentShader = "uniform vec3 groove, longAxis, lateral; uniform float axisLength, spreadStart;\n" + shader.fragmentShader.replace(
          "#include <opaque_fragment>", `outgoingLight += overlayOn * vec3(1.,0.57,0.11) * (${spread});\n#include <opaque_fragment>`);
      });
    }
  }
  function addPath(id: string, geometry: BufferGeometry) {
    const head = { value: DARK };
    paths.set(id, head);
    const node = id.endsWith("_node"), atrial = id === "internodal_pathways" || id === "bachmann_bundle", purkinje = id === "purkinje_fibers";
    const blocked = purkinje && !!c.bundleBlock;
    const material = new MeshBasicMaterial({ color: "#ac8740", transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
    const chaotic = (af && atrial) || (vf && purkinje);
    patch(material, ["path",node,chaotic,!!blocked].join("-"), shader => {
      shader.uniforms.head = head;
      shader.uniforms.blockedSign = { value: c.bundleBlock === "right_bundle_branch" ? -1 : 1 };
      shader.vertexShader = "varying float pathFraction;\n" + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\npathFraction=uv.x;");
      const band = chaotic ? "smoothstep(0.27,0.93,sin(clockTime*33.+dot(atlasPoint,vec3(590.,472.,641.))))"
        : node ? "step(0.,head)" : "exp(-pow(abs(pathFraction-head)/0.18,2.))";
      shader.fragmentShader = "varying float pathFraction; uniform float head,blockedSign; uniform vec3 groove,leftward;\n" + shader.fragmentShader.replace(
        "#include <color_fragment>", `#include <color_fragment>
        float band = ${band};
        ${blocked ? `if(dot(atlasPoint-groove,leftward)*blockedSign>0.) band=0.;` : ""}
        diffuseColor.rgb = mix(vec3(.36,.21,.052),vec3(1.,.93,.59),band);
        diffuseColor.a = .45 + .55 * band;`);
    });
    const mesh = new Mesh(geometry, material); mesh.renderOrder = 8;
    group.add(mesh); cleanup.push(() => material.dispose());
  }
  for (const [id, points] of extraPaths(model, rhythm)) {
    const geo = new TubeGeometry(new CatmullRomCurve3(points), 64, 0.0009, 7, false);
    const positions = geo.getAttribute("position");
    const point = vec();
    geo.setAttribute("innerWeight",new BufferAttribute(Float32Array.from({length:positions.count},(_,i) => axes.inner(point.fromBufferAttribute(positions,i))),1));
    geo.setAttribute("attachmentWeight",new BufferAttribute(Float32Array.from({length:positions.count},(_,i) => axes.weight(id,point.fromBufferAttribute(positions,i))),1));
    geo.setAttribute("weakWeight",new BufferAttribute(Float32Array.from({length:positions.count},(_,i) => weak.at(id,vec().fromBufferAttribute(positions,i))),1));
    geo.setAttribute("rootPulse",new BufferAttribute(new Float32Array(positions.count*3),3));
    addPath(id, geo); cleanup.push(() => geo.dispose());
  }
  cleanup.push(engine.warmFeatureMaterials());
  return {
    update(t: number, visible: boolean, current = rhythm) {
      const cycle = current.cycle(t);
      uniforms.phase.value.set(cycle.atrial, cycle.ventricular, cycle.arterial);
      uniforms.clockTime.value = t; uniforms.overlayOn.value = Number(visible);
      group.visible = visible;
      if (visible) {
        const state = conductionAt(current, t);
        uniforms.ventricularAge.value = Number.isFinite(state.v) ? state.v : -10;
        paths.forEach((head, id) => { head.value = state.heads[id] ?? DARK; });
      }
    },
    dispose() { engine.setLabelDisplacement(); model.root.remove(group); cleanup.forEach(fn => fn()); engine.requestDraw(); },
  };
}
