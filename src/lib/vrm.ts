import { VRMLoaderPlugin, VRMUtils, type VRM } from '@pixiv/three-vrm';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export async function loadMarmot(): Promise<VRM> {
  const loader = new GLTFLoader();
  loader.register(parser => new VRMLoaderPlugin(parser));
  const gltf = await loader.loadAsync(`${import.meta.env.BASE_URL}models/Marmot.vrm`);
  const vrm = gltf.userData.vrm as VRM | undefined;
  if (!vrm) throw new Error('The model does not contain a VRM humanoid.');
  VRMUtils.rotateVRM0(vrm);
  // We animate the normalized eye bones ourselves, independently of the head.
  if (vrm.lookAt) vrm.lookAt.autoUpdate = false;
  vrm.humanoid.getNormalizedBoneNode('leftUpperArm')!.rotation.z = 1.12;
  vrm.humanoid.getNormalizedBoneNode('rightUpperArm')!.rotation.z = -1.12;
  vrm.humanoid.getNormalizedBoneNode('leftLowerArm')!.rotation.y = -0.12;
  vrm.humanoid.getNormalizedBoneNode('rightLowerArm')!.rotation.y = 0.12;
  vrm.scene.traverse(object => { object.frustumCulled = false; });
  vrm.update(0);
  return vrm;
}
