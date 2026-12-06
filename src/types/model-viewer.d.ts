import type { DetailedHTMLProps, HTMLAttributes } from 'react';

export interface ModelViewerMaterialPbr {
  baseColorFactor: [number, number, number, number];
  roughnessFactor: number;
  metallicFactor: number;
  setBaseColorFactor: (rgba: [number, number, number, number] | string) => void;
  setRoughnessFactor: (roughness: number) => void;
}

export interface ModelViewerMaterial {
  name?: string;
  pbrMetallicRoughness?: ModelViewerMaterialPbr;
}

export interface ModelViewerElementInstance extends HTMLElement {
  cameraOrbit: string;
  cameraTarget: string;
  fieldOfView: string;
  autoRotate: boolean;
  canActivateAR?: boolean;
  activateAR?: () => Promise<void>;
  model?: {
    materials: ModelViewerMaterial[];
  };
  jumpCameraToGoal?: () => void;
  getCameraOrbit?: () => { theta: number; phi: number; radius: number };
}

export interface ModelViewerAttributes extends HTMLAttributes<ModelViewerElementInstance> {
  src?: string;
  poster?: string;
  alt?: string;
  ar?: boolean;
  'ar-modes'?: string;
  'camera-controls'?: boolean;
  'touch-action'?: string;
  'auto-rotate'?: boolean;
  'environment-image'?: string;
  'shadow-intensity'?: string;
  'shadow-softness'?: string;
  exposure?: string;
  'tone-mapping'?: string;
  'camera-orbit'?: string;
  'min-camera-orbit'?: string;
  'max-camera-orbit'?: string;
  'interaction-prompt'?: string;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': DetailedHTMLProps<ModelViewerAttributes, ModelViewerElementInstance>;
    }
  }
}
