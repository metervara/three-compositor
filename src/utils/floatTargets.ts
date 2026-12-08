import {
  FloatType,
  HalfFloatType,
  NearestFilter,
  NearestMipmapNearestFilter,
} from "three";
import type { RenderTargetOptions, WebGLRenderer } from "three";

/**
 * True when FloatType textures can be sampled with linear filtering.
 *
 * iOS WebKit (Safari, and Chrome/Firefox on iPhone, which use the same engine)
 * has no `OES_texture_float_linear`. There, a FloatType texture whose min or
 * mag filter is anything but nearest is incomplete and every read returns 0.
 */
export function supportsFloatLinear(renderer: WebGLRenderer): boolean {
  return renderer.extensions.has("OES_texture_float_linear");
}

// three's RenderTarget defaults both filters to LinearFilter, so `undefined`
// counts as filtering.
function isFiltering(filter: unknown): boolean {
  return filter !== NearestFilter && filter !== NearestMipmapNearestFilter;
}

/** Drops keys whose value is `undefined`, so they can't override defaults. */
export function definedOptions<T extends object>(options?: T): Partial<T> {
  if (!options) return {};
  return Object.fromEntries(
    Object.entries(options).filter(([, value]) => value !== undefined)
  ) as Partial<T>;
}

const warned = new Set<string>();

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
export function resolveFloatTargetOptions<T extends RenderTargetOptions>(
  options: T,
  renderer: WebGLRenderer | undefined,
  label: string,
  typeIsExplicit: boolean
): T {
  if (!renderer) return options;
  if (options.type !== FloatType) return options;
  if (!isFiltering(options.minFilter) && !isFiltering(options.magFilter)) return options;
  if (supportsFloatLinear(renderer)) return options;

  if (!typeIsExplicit) {
    return { ...options, type: HalfFloatType };
  }

  if (!warned.has(label)) {
    warned.add(label);
    console.warn(
      `[three-compositor] ${label}: FloatType with linear filtering, but this ` +
        "device has no OES_texture_float_linear (all iOS browsers), so reads " +
        "return 0. Use NearestFilter, or HalfFloatType if you need filtering."
    );
  }
  return options;
}
