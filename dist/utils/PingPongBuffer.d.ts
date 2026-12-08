import { WebGLRenderTarget, RenderTargetOptions, WebGLRenderer } from 'three';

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
export declare class PingPongBuffer {
    private rtA;
    private rtB;
    private flag;
    constructor(width: number, height: number, options?: Partial<RenderTargetOptions>, renderer?: WebGLRenderer);
    get read(): WebGLRenderTarget<import('three').Texture<unknown>>;
    get write(): WebGLRenderTarget<import('three').Texture<unknown>>;
    swap(): void;
    dispose(): void;
}
