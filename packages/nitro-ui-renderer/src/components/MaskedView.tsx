// Apps on another UI framework typecheck this file through its types, with their own JSX setting.
/** @jsxImportSource react */
import type { ReactNode } from 'react'
import { NativeMaskedView } from './MaskedViewHost'
import { View, type SharedViewProps } from './View'

/** Content, layout, and alpha mask for {@linkcode MaskedView}. */
export type MaskedViewProps = SharedViewProps & {
  /** The mask's alpha controls content visibility. Its colors are ignored. */
  maskElement: ReactNode
}
export { NativeMaskedView }

/**
 * Reveals children through the alpha of {@linkcode MaskedViewProps.maskElement}.
 * The mask fills the view, does not participate in content layout, and cannot receive touches.
 * Transparent mask pixels hide content; an empty mask hides all content.
 */
export function MaskedView({ maskElement, children, ...props }: MaskedViewProps) {
  return (
    <NativeMaskedView {...props}>
      <View isUserInteractionEnabled={false} layout={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}>
        {maskElement}
      </View>
      {children}
    </NativeMaskedView>
  )
}
