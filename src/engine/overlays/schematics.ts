import { Ray, Vector3 } from "three";
import { Anatomy, Surface, along, mean, mix, vec } from "../geometry";

export interface Fiber { points: Vector3[]; radius: number; fromRoot?: number }
export interface NodeBody { center: Vector3; radii: Vector3 }
export interface Schematic { fibers: Fiber[]; nodes: NodeBody[] }
export type Schematics = Record<string, Schematic>;
const mm = 0.001;
const offset = (p: Vector3, x: number, y: number, z: number) => p.clone().add(vec(x, y, z).multiplyScalar(mm));
const fiber = (points: Vector3[], radius: number): Fiber => ({ points, radius: radius * mm });
const body = (p: Vector3, x: number, y: number, z: number): NodeBody => ({ center: p, radii: vec(x, y, z).multiplyScalar(mm) });
const curves = (...fibers: Fiber[]): Schematic => ({ fibers, nodes: [] });
const end = (line: Vector3[]) => line[line.length - 1];

/** Sample a route on a particular anatomical face, retaining shared endpoints at junctions. */
function projectRoute(guides: Vector3[], project: (p: Vector3) => Vector3, steps = 12) {
  const path = Array.from({ length: steps + 1 }, (_, i) => project(along(guides, i / steps)));
  return path.filter((p, i) => i === 0 || p.distanceToSquared(path[i - 1]) > 1e-12);
}

// Minimize separation from both structures with a weaker preference for the anatomical aspect.
function junction(wall: Surface, other: Surface, target: Vector3, bias = 0.16) {
  let best = Infinity, point = target;
  for (let i = 0; i < wall.points.length; i += 3) {
    const p = wall.points[i], preference = p.distanceToSquared(target) * bias;
    if (preference >= best) continue;
    const score = preference + p.distanceToSquared(other.nearest(p));
    if (score < best) { best = score; point = p; }
  }
  return point.clone();
}

function randomSequence() {
  let state = 2022;
  return () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
}

/** Insert surface samples where a straight chord would bridge a fold in the endocardium. */
function endocardialFiber(wall: Surface, guides: Vector3[], radius: number) {
  const points = [guides[0]];
  const follow = (a: Vector3, b: Vector3, depth: number) => {
    const middle = mix(a, b, 0.5), onWall = wall.nearest(middle);
    if (depth < 4 && middle.distanceTo(onWall) > 0.45 * mm && a.distanceTo(b) > mm) {
      follow(a, onWall, depth + 1);
      follow(onWall, b, depth + 1);
    } else points.push(b);
  };
  for (let i = 1; i < guides.length; i++) follow(guides[i - 1], guides[i], 0);
  return fiber(points, radius);
}

// A straight valve-to-apex line cuts across myocardium, particularly in the crescent-shaped
// RV. Locate the lumen on successive cross sections. On a closed shell the second and third
// ray crossings bound a cavity gap (and so do successive exit/entry pairs).
function cavityAxis(wall: Surface, apex: Vector3, valve: Vector3, opposite: Vector3) {
  const axis = valve.clone().sub(apex).normalize();
  const outward = wall.center.clone().sub(opposite);
  outward.addScaledVector(axis, -outward.dot(axis)).normalize();
  const across = vec().crossVectors(axis, outward);
  const span = wall.bounds.getSize(vec()).length();
  const centers: Vector3[] = [];
  for (let slice = 1; slice <= 18; slice++) {
    const section = mix(apex, valve, slice / 20);
    const gaps: { center: Vector3; width: number }[] = [];
    for (let i = -4; i <= 4; i++) {
      const start = section.clone().addScaledVector(across, i * span / 22).addScaledVector(outward, span);
      const ray = new Ray(start, outward.clone().negate()), hits: Vector3[] = [];
      for (let j = 0; j < 16; j++) {
        const hit = wall.hit(ray);
        if (!hit) break;
        hits.push(hit);
        ray.origin.copy(hit).addScaledVector(ray.direction, 1e-6);
      }
      for (let j = 1; j + 1 < hits.length; j += 2) {
        const width = hits[j].distanceTo(hits[j + 1]);
        if (width > 1.5 * mm) gaps.push({ center: mix(hits[j], hits[j + 1], 0.5), width });
      }
    }
    if (!gaps.length) continue;
    const sum = gaps.reduce((total, gap) => total + gap.width, 0);
    const middle = gaps.reduce((v, gap) => v.addScaledVector(gap.center, gap.width / sum), vec());
    // Keep the seed inside an observed gap, even in a concave cross section.
    centers.push(gaps.reduce((best, g) => g.center.distanceToSquared(middle) < best.center.distanceToSquared(middle) ? g : best).center);
  }
  return centers.length > 1 ? centers : [mix(apex, valve, 0.3), mix(apex, valve, 0.8)];
}

/** Input and output use original atlas coordinates (metres). No scene, DOM or renderer is required. */
export function generateSchematics(anatomy: Anatomy): Schematics {
  const p = anatomy.parts;
  const ra = p.right_cardiac_atrium, la = p.left_cardiac_atrium;
  const rv = p.right_ventricle, lv = p.left_ventricle, septum = p.interventricular_septum;
  const tv = p.tricuspid_valve, mv = p.mitral_valve, aortic = p.aortic_valve.center;
  const svc = anatomy.centreline("superior_vena_cava")[0];
  const sa = junction(ra, p.superior_vena_cava, offset(svc, -4, 0, 8)).lerp(ra.center, 0.015);
  const ostium = anatomy.centreline("coronary_sinus")[0];
  const attachment = tv.nearest(offset(ostium, 2, 4, 4));
  const av = ra.nearest(vec(attachment.x, attachment.y + 5 * mm, ostium.z + 3 * mm));
  const atrialWall = (q: Vector3) => ra.nearest(q).lerp(ra.center, 0.012);
  const atrialPaths = [vec(-0.2, 0.3, 1), vec(-1, 0.05, 0.08), vec(-0.6, -0.3, -1)].map(dir => {
    const guide = anatomy.resolveAnchor({ structureId: "right_cardiac_atrium", dir: dir.toArray() });
    const route = projectRoute([sa, guide, av], atrialWall);
    route[0] = sa; route[route.length - 1] = av;
    return fiber(route, 0.55);
  });
  const roof = anatomy.resolveAnchor({ structureId: "left_cardiac_atrium", dir: [0.1, 1, 0.5] });
  const bachStart = atrialPaths[0].points[2];
  const groove = mix(ra.nearest(roof), la.nearest(bachStart), 0.5);
  const bach = [...projectRoute([bachStart, groove], atrialWall, 5),
    ...projectRoute([groove, roof], q => la.nearest(q), 6)];
  bach[0] = bachStart;
  const crest = septum.nearest(offset(av, 1, -4, 8));
  const septalAxis = anatomy.apex.clone().sub(crest).normalize();
  const alongCrest = septum.nearest(aortic).sub(crest);
  alongCrest.addScaledVector(septalAxis, -alongCrest.dot(septalAxis)).normalize();
  const bifurcation = septum.nearest(crest.clone().addScaledVector(alongCrest, 10 * mm));
  const rPap = p.papillary_muscle_of_heart_ant;
  const rApex = rv.farthest(tv.center);
  const rvCavity = cavityAxis(rv, rApex, tv.center, lv.center);
  const lvCavity = cavityAxis(lv, anatomy.apex, mv.center, rv.center);
  const rightFace = (q: Vector3) => septum.nearest(q.clone().lerp(rv.center, 0.09));
  const leftFace = (q: Vector3) => septum.nearest(q.clone().lerp(lv.center, 0.09));
  const right = projectRoute([bifurcation, rPap.nearest(rApex), septum.nearest(rvCavity[0])], rightFace, 18);
  const split = leftFace(bifurcation.clone().addScaledVector(septalAxis, 8 * mm));
  const left = projectRoute([bifurcation, split], leftFace, 5);
  left[0] = right[0] = bifurcation;
  const fascicle = (pap: Surface) => {
    // The attachment is the apexward muscle surface adjoining the myocardium. Terminate
    // on the endocardial side of the attachment so the terminal network follows the wall.
    const base = lv.nearest(junction(pap, lv, pap.farthest(mv.center), 0.015));
    return [end(left), leftFace(mix(end(left), base, 0.35)), mix(leftFace(base), base, 0.5), base];
  };
  const anterior = fascicle(p.papillary_muscle_of_heart_antlat);
  const posterior = fascicle(p.papillary_muscle_of_heart_posmed);
  return {
    sinoatrial_node: { nodes: [body(sa, 1.8, 7.5, 1.8)], fibers: [] },
    atrioventricular_node: { nodes: [body(av, 3, 2, 1.5)], fibers: [] },
    internodal_pathways: curves(...atrialPaths), bachmann_bundle: curves(fiber(bach, 0.85)),
    bundle_of_his: curves(fiber([av, mix(av, crest, 0.55), crest, bifurcation], 0.95)),
    right_bundle_branch: curves(fiber(right, 0.7)), left_bundle_branch: curves(fiber(left, 1.35)),
    left_anterior_fascicle: curves(fiber(anterior, 0.65)), left_posterior_fascicle: curves(fiber(posterior, 0.7)),
    purkinje_fibers: purkinjeNetwork([
      { wall: rv, cavity: rvCavity, root: end(right) },
      { wall: lv, cavity: lvCavity, root: end(anterior) },
      { wall: lv, cavity: lvCavity, root: end(posterior) },
    ]),
    ...autonomicNerves(anatomy, sa, av),
  };
}

function purkinjeNetwork(terminals: { wall: Surface; cavity: Vector3[]; root: Vector3 }[]): Schematic {
  const random = randomSequence();
  const network = curves();
  // Cast from the cavity toward the free wall, taking the FIRST shell intersection (endocardium).
  // Each daughter starts on its parent, and fans upward toward the valve ring.
  for (const { wall, cavity, root } of terminals) {
    const longitudinal = end(cavity).clone().sub(cavity[0]).normalize();
    const across = vec().crossVectors(longitudinal, vec(0, 0, 1)).normalize();
    const lateral = vec().crossVectors(longitudinal, across);
    const slices = Array.from({ length: 33 }, (_, i) => along(cavity, i / 32));
    const closest = slices.reduce((best, q, i) => q.distanceToSquared(root) < slices[best].distanceToSquared(root) ? i : best, 0);
    const rootHeight = closest / 32, radial = root.clone().sub(slices[closest]);
    const rootAngle = Math.atan2(radial.dot(lateral), radial.dot(across));
    const inner = (height: number, theta: number) => {
      const origin = along(cavity, height);
      const dir = across.clone().multiplyScalar(Math.cos(theta)).addScaledVector(lateral, Math.sin(theta));
      return wall.hit(new Ray(origin, dir)) ?? wall.nearest(origin.clone().addScaledVector(dir, 0.025));
    };
    for (let k = 0; k < 5; k++) {
      const spread = (k - 2) * 0.74 + (random() - 0.5) * 0.18;
      const theta = rootAngle + spread;
      const points = [root];
      for (let j = 1; j <= 12; j++) {
        const t = j / 12;
        const height = t < 0.25 ? rootHeight + (0.25 - rootHeight) * t * 4 : 0.25 + (t - 0.25) * 0.56;
        points.push(inner(height, rootAngle + spread * t));
      }
      const trunk = endocardialFiber(wall, points, 0.3);
      network.fibers.push(trunk);
      let fromRoot = 0;
      for (let j = 1; j < trunk.points.length; j++) {
        fromRoot += trunk.points[j].distanceTo(trunk.points[j - 1]);
        if (trunk.points[j].equals(points[9])) break;
      }
      for (const side of [-1, 1]) {
        const daughter = [points[9]];
        const top = 0.72 + 0.12 * random();
        const forkAngle = rootAngle + spread * 0.75;
        const turn = theta + side * 0.36 - forkAngle;
        for (let j = 1; j <= 5; j++) {
          const t = j / 5;
          daughter.push(inner(0.53 + (top - 0.53) * t, forkAngle + turn * t));
        }
        network.fibers.push({ ...endocardialFiber(wall, daughter, 0.21), fromRoot });
      }
    }
  }
  return network;
}

function autonomicNerves(anatomy: Anatomy, sa: Vector3, av: Vector3): Schematics {
  const p = anatomy.parts;
  const arch = p.aortic_arch, rpa = p.pulmonary_artery_R;
  const underside = arch.nearest(rpa.center);
  const plex = offset(mix(underside, rpa.nearest(underside), 0.65), 0, -1, 3);
  const knot: Schematic = curves();
  for (let i = 0; i < 4; i++) {
    const loop = Array.from({ length: 10 }, (_, j) => {
      const a = j / 9 * Math.PI * 2;
      return offset(plex, 4 * Math.cos(a + i), 1.5 * Math.sin(2 * a + i), 2.5 * Math.sin(a));
    });
    knot.fibers.push(fiber(loop, 0.45));
    knot.nodes.push(body(loop[2], 0.85, 0.65, 0.65));
  }
  const between = mean([p.left_common_carotid_artery_a.center, p.left_subclavian_artery_a.center]);
  const brachio = p.brachiocephalic_artery_a.center;
  const superior = (q: Vector3) => vec(q.x, arch.bounds.max.y + 40 * mm, q.z);
  const rightNeck = offset(brachio, -6, 0, 1);
  const archFront = anatomy.resolveAnchor({ structureId: "aortic_arch", dir: [0.8, 0, 0.65] });
  const rightPlex = knot.fibers[0].points[4], leftPlex = knot.fibers[0].points[0];
  const rightVagus = [superior(rightNeck), rightNeck, offset(p.superior_vena_cava.nearest(brachio), 2, -3, 0), offset(plex, -4, 4, 1), rightPlex];
  const leftVagus = [superior(between), between, offset(archFront, 1, 0, 1), offset(plex, 4, 3, 1), leftPlex];
  const toSA = [rightPlex, p.right_cardiac_atrium.nearest(anatomy.centreline("superior_vena_cava")[0]), sa];
  const toAV = [leftPlex, p.left_cardiac_atrium.nearest(p.aortic_valve.center), av];
  const vagus = curves(fiber(rightVagus, 0.7), fiber(leftVagus, 0.7), fiber(toSA, 0.65), fiber(toAV, 0.65));
  const sympathetic = curves();
  for (const side of [-1, 1]) {
    const vessel = side < 0 ? p.superior_vena_cava : arch;
    const behind = vessel.nearest(offset(vessel.center, side * 25, 0, -30));
    const chain = offset(behind, side * 5, 0, -5);
    sympathetic.fibers.push(fiber([superior(chain), chain, offset(plex, side * 8, 3, -4), plex], 0.7));
  }
  sympathetic.fibers.push(fiber([plex, offset(toSA[1], -2, 0, -2), sa], 0.55), fiber([plex, offset(toAV[1], 2, -2, 0), av], 0.55));
  for (const id of ["right_coronary_artery", "left_anterior_descending_artery", "left_circumflex_artery"]) {
    const line = anatomy.centreline(id).map(q => {
      const outward = q.clone().sub(anatomy.heart).normalize();
      return p[id].nearest(q.clone().addScaledVector(outward, 4 * mm)).addScaledVector(outward, 0.7 * mm);
    });
    sympathetic.fibers.push(fiber([plex, mix(plex, line[0], 0.5), ...line], 0.65));
  }
  return { cardiac_plexus: knot, vagus_cardiac_branches: vagus, sympathetic_cardiac_nerves: sympathetic };
}
