import { MaskedView as NativeMaskedViewSpec } from '../specs/MaskedView.nitro'
import { registerView } from '../ViewRegistry'
import { viewPropsSetters } from '../ViewPropSetters'

/**
 * Host view underlying {@linkcode MaskedView}. Its first child supplies the alpha mask;
 * later children supply content. Prefer {@linkcode MaskedView} to keep mask layout separate from content.
 */
export const NativeMaskedView = registerView('MaskedView', () => new NativeMaskedViewSpec(), viewPropsSetters)
