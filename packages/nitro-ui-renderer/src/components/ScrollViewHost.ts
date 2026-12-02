import { ScrollView as ScrollViewHybrid } from "../hybrids";
import { viewPropsSetters } from "../ViewPropSetters";
import { registerView } from "../ViewRegistry";

/** Internal host for the ScrollView component. */
export const ScrollViewHostComponent = registerView(
  "ScrollView",
  () => new ScrollViewHybrid(),
  {
    ...viewPropsSetters,
    showsVerticalScrollIndicator(view, propValue) {
      view.showsVerticalScrollIndicator = propValue ?? true;
    },
    showsHorizontalScrollIndicator(view, propValue) {
      view.showsHorizontalScrollIndicator = propValue ?? true;
    },
    contentInsetAdjustmentBehavior(view, propValue) {
      view.contentInsetAdjustmentBehavior = propValue ?? "automatic";
    },
    isNestedScrollingEnabled(view, propValue) {
      view.isNestedScrollingEnabled = propValue;
    },
  },
);
