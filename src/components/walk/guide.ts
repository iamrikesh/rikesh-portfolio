import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { centers } from "./campus";
import type { Hud } from "./engine";

// The same rig used in the homepage portrait. Only the idle clip is needed here.
export function createGuide(scene: T.Scene) {
  const decoder = new DRACOLoader().setDecoderPath("/draco/");
  const loader = new GLTFLoader().setDRACOLoader(decoder);
  const guide = new T.Group();
  scene.add(guide);
  let disposed = false,
    mixer: T.AnimationMixer | undefined,
    previous = -1,
    previousZ = 0;
  const target = new T.Vector3();
  const rest = new Map<T.Object3D, T.Quaternion>();
  const bones: Record<string, T.Object3D> = {};
  function release(root: T.Object3D) {
    root.traverse((node) => {
      if (node instanceof T.SkinnedMesh) node.skeleton.dispose();
      if (node instanceof T.Mesh) {
        node.geometry.dispose();
        for (const m of Array.isArray(node.material)
          ? node.material
          : [node.material]) {
          for (const value of Object.values(m))
            if (value instanceof T.Texture) value.dispose();
          m.dispose();
        }
      }
    });
  }
  loader.load(
    "/models/avatar.glb",
    (asset) => {
      decoder.dispose();
      if (disposed) {
        release(asset.scene);
        return;
      }
      const body = asset.scene;

      mixer = new T.AnimationMixer(body);
      if (asset.animations[0]) mixer.clipAction(asset.animations[0]).play();
      mixer.update(0);
      body.updateMatrixWorld(true);
      const bounds = new T.Box3().setFromObject(body, true);
      const scale = 1.82 / Math.max(0.1, bounds.max.y - bounds.min.y);
      body.scale.multiplyScalar(scale);
      body.position.y -= bounds.min.y * scale;
      guide.add(body);
      body.traverse((node) => {
        if (node instanceof T.Bone)
          bones[node.name.replace("mixamorig", "")] = node;
      });
    },
    undefined,
    () => {
      decoder.dispose();
    },
  );
  return {
    update(
      hud: Hud,
      x: number,
      z: number,
      dt: number,
      time: number,
      enabled: boolean,
      reduced: boolean,
    ) {
      const { place, stage } = hud;
      guide.visible = enabled && stage !== "approach";
      if (!guide.visible) return;
      const center = centers[place] ?? 0;
      let gx = center + 1.32,
        gz = 3.15;
      if (place === 3) {
        gx = -24.12;
        gz = 11.7;
      } else if (place === 4 || place === 5) {
        gx = place === 4 ? -5.55 : 5.55;
        gz = -4.04;
      } else if (place === 6) {
        gx = 1.15;
        gz = 12.6;
      } else if (place === 7) {
        gx = 0.85;
        gz = 19.15;
      } else if (stage === "moving" || stage === "lobby" || stage === "desk") {
        gz = Math.max(-6.55, z - 3.6);
        gx = center + T.MathUtils.smoothstep(Math.abs(gz), 0.65, 3) * 1.42;
      }
      const advancing = stage === "moving" && gz > -6.52;
      if (
        previous !== place ||
        reduced ||
        Math.abs(guide.position.z - gz) > 5
      ) {
        guide.position.set(gx, 0.06, gz);
      } else {
        guide.position.lerp(target.set(gx, 0.06, gz), 1 - Math.exp(-dt * 9));
      }
      previous = place;
      const angle = advancing
        ? Math.PI
        : Math.atan2(x - guide.position.x, z - guide.position.z);
      const delta = angle - guide.rotation.y;
      guide.rotation.y +=
        Math.atan2(Math.sin(delta), Math.cos(delta)) *
        (reduced ? 1 : 1 - Math.exp(-dt * 10));
      if (Math.hypot(guide.position.x - x, guide.position.z - z) < 1.05)
        guide.visible = false;
      if (mixer) {
        for (const [bone, rotation] of rest) bone.quaternion.copy(rotation);
        mixer.setTime(time);
        for (const name of [
          "Head",
          "LeftArm",
          "RightArm",
          "LeftUpLeg",
          "RightUpLeg",
          "LeftLeg",
          "RightLeg",
        ]) {
          const bone = bones[name];
          if (bone) {
            if (!rest.has(bone)) rest.set(bone, bone.quaternion.clone());
            else rest.get(bone)!.copy(bone.quaternion);
          }
        }
        const stride = reduced
          ? 0
          : Math.min(
              1,
              Math.abs(guide.position.z - previousZ) /
                Math.max(0.001, dt * 2.4),
            );
        const phase = guide.position.z * 3.65;
        for (const side of ["Left", "Right"]) {
          const swing = Math.sin(phase) * (side === "Left" ? 1 : -1) * stride;
          bones[side + "UpLeg"]?.rotateX(0.46 * swing);
          bones[side + "Leg"]?.rotateX(-0.46 * Math.max(0, swing));
          bones[side + "Arm"]?.rotateX(-0.24 * swing);
        }
        bones.Head?.rotateX(0.045 * Math.sin(time * 2));
      }
      previousZ = guide.position.z;
    },
    dispose() {
      disposed = true;
      decoder.dispose();
      mixer?.stopAllAction();
      scene.remove(guide);
      release(guide);
    },
  };
}
