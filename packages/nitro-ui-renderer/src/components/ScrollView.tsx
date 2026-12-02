// Apps on another UI framework typecheck this file through its types, with their own JSX setting.
/** @jsxImportSource react */
import type { LayoutStyleProps } from "../types/LayoutStyleProps";
import type { ContentInsetAdjustmentBehavior } from "../specs/ScrollView.nitro";
import { ScrollViewHostComponent } from "./ScrollViewHost";
import type { SharedViewProps } from "./View";

export type { ContentInsetAdjustmentBehavior };

export interface ScrollViewProps extends SharedViewProps {
  /** Shows the vertical scroll indicator. Defaults to true; removing the prop restores it. */
  showsVerticalScrollIndicator?: boolean;
  /** Shows the horizontal scroll indicator. Defaults to true; removing the prop restores it. */
  showsHorizontalScrollIndicator?: boolean;
  /**
   * How iOS adds safe-area insets to the scrollable area. Defaults to `automatic`.
   * Use `never` when the content already pads for the safe area. Android ignores it.
   */
  contentInsetAdjustmentBehavior?: ContentInsetAdjustmentBehavior;
  /**
   * Lets this view scroll before a scrolling parent, such as a modal sheet, takes over the drag.
   * Android only. iOS ignores it. Defaults to false.
   */
  isNestedScrollingEnabled?: boolean;
}

const defaultLayout: LayoutStyleProps = {
  // w/o this the scroll view view would equal content size, which would prevent it from scrolling
  flex: 1,
  overflow: "scroll",
};
export function ScrollView({layout, ...props}: ScrollViewProps) {
  return (
    <ScrollViewHostComponent
      layout={{
        ...defaultLayout,
        ...layout,
      }}
      {...props}
    />
  );
}
