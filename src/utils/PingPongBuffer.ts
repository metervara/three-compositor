import {
  WebGLRenderTarget,
  NearestFilter,
  ClampToEdgeWrapping,
  RGBAFormat,
  FloatType,
} from "three";
import type { RenderTargetOptions, WebGLRenderer } from "three";
import { definedOptions, resolveFloatTargetOptions } from "./floatTargets";

/**
 * Two FloatType render targets for GPGPU state (positions, velocities, ...).
 *
 * Filtering defaults to NearestFilter: state is read at texel centres, and
 * float textures can't be linearly filtered on iOS. Pass
 * `minFilter`/`magFilter: LinearFilter` when you need interpolated reads
 * (e.g. advection); with a `renderer` the buffer then falls back to
 * HalfFloatType on devices that can't filter floats, unless you also set
 * `type` yourself.
 */
export class PingPongBuffer {
  private rtA: WebGLRenderTarget;
  private rtB: WebGLRenderTarget;
  private flag = false;

  constructor(
    width: number,
    height: number,
    options?: Partial<RenderTargetOptions>,
    renderer?: WebGLRenderer
  ) {
    const explicit = definedOptions(options);
    const params = resolveFloatTargetOptions(
      {
        minFilter: NearestFilter,
        magFilter: NearestFilter,
        wrapS: ClampToEdgeWrapping,
        wrapT: ClampToEdgeWrapping,
        format: RGBAFormat,
        type: FloatType,
        depthBuffer: false,
        stencilBuffer: false,
        ...explicit,
      },
      renderer,
      "PingPongBuffer",
      explicit.type !== undefined
    );
    this.rtA = new WebGLRenderTarget(width, height, params);
    this.rtB = new WebGLRenderTarget(width, height, params);
    this.rtA.texture.generateMipmaps = false;
    this.rtB.texture.generateMipmaps = false;
    this.rtA.texture.anisotropy = 1;
    this.rtB.texture.anisotropy = 1;
  }

  get read() {
    return this.flag ? this.rtA : this.rtB;
  }

  get write() {
    return this.flag ? this.rtB : this.rtA;
  }

  swap() {
    this.flag = !this.flag;
  }

  dispose() {
    this.rtA.dispose();
    this.rtB.dispose();
  }
}
