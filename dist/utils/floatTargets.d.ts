import { RenderTargetOptions, WebGLRenderer } from 'three';

/**
 * True when FloatType textures can be sampled with linear filtering.
 *
 * iOS WebKit (Safari, and Chrome/Firefox on iPhone, which use the same engine)
 * has no `OES_texture_float_linear`. There, a FloatType texture whose min or
 * mag filter is anything but nearest is incomplete and every read returns 0.
 */
export declare function supportsFloatLinear(renderer: WebGLRenderer): boolean;
/** Drops keys whose value is `undefined`, so they can't override defaults. */
export declare function definedOptions<T extends object>(options?: T): Partial<T>;
/**
 * Makes render-target options usable on contexts that can't filter floats.
 *
 * Only acts when the target is FloatType with a filtering min/mag filter and
 * the context lacks `OES_texture_float_linear`:
 * - type chosen by the compositor (not the caller): switch to HalfFloatType,
 *   which WebGL2 always filters, and keep the linear filtering;
 * - type chosen by the caller: keep it (explicit options win) and warn once.
 *
 * Without a renderer the options are returned unchanged.
 */
export declare function resolveFloatTargetOptions<T extends RenderTargetOptions>(options: T, renderer: WebGLRenderer | undefined, label: string, typeIsExplicit: boolean): T;
