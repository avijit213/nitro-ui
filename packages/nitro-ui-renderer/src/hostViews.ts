import type { View } from "./specs/View.nitro";
import type { ReconcilerElementType, ReconcilerProps } from "./types/NitroUIReconcilerHostConfig";
import type { ViewDefinitionMap, ViewPropsMap } from "./types/ViewPropsUpdater";
import { viewRegistry } from "./ViewRegistry";
import { arePropArraysEqual } from "./utils/arePropArraysEqual";

// Renderer host callbacks don't preserve the relationship between type, props,
// and instance. Erase it only here; each renderer pairs an instance with its host type.
export const hostViewRegistry = viewRegistry as {
  factories: Partial<
    Record<ReconcilerElementType, (props: ReconcilerProps) => View>
  >;
  propSetters: Partial<
    Record<
      ReconcilerElementType,
      Record<string, (view: View, propValue: unknown, previousPropValue?: unknown) => void>
    >
  >;
};

/** Creates the native view registered for a host type. */
export function createHostView<Type extends ReconcilerElementType>(
  type: Type,
  props: ViewPropsMap[Type],
): ViewDefinitionMap[Type]["view"] {
  const viewFactory = viewRegistry.factories[type];
  if (viewFactory == null) {
    throw new Error(`No view registered for type: ${type}`);
  }
  return viewFactory(props);
}

/**
 * Applies one changed prop, for renderers that report props one at a time.
 * The caller calls `view.afterUpdate()` once its batch of props is applied.
 * @returns Whether a prop setter ran.
 */
export function setHostViewProp(
  view: View,
  type: ReconcilerElementType,
  propName: string,
  propValue: unknown,
  previousPropValue?: unknown,
): boolean {
  const propSetter = hostViewRegistry.propSetters[type]?.[propName];
  if (propSetter == null || propValue === previousPropValue) {
    return false;
  }
  if (Array.isArray(propValue) && Array.isArray(previousPropValue) && arePropArraysEqual(propValue, previousPropValue)) {
    return false;
  }
  propSetter(view, propValue, previousPropValue);
  return true;
}

export const updatePropsOnView = ((
  view: View,
  type: ReconcilerElementType,
  props: ReconcilerProps,
  prevProps?: ReconcilerProps,
) => {
  const propSetters = hostViewRegistry.propSetters[type]

  // Check if a prop has been removed
  if (prevProps != null) {
    for (const key in prevProps) {
      if (key in props) {
        continue
      }
      if (prevProps[key] === undefined) {
        continue
      }
      // Prop was reset / removed:
      const propSetter = propSetters?.[key]
      if (propSetter != null) {
        propSetter(view, undefined, prevProps[key])
      }
    }
  }

  // A performance benchmark showed that Hermes favored scanning present keys
  // over Object.keys() allocations or checking every supported prop.
  for (const key in props) {
    const propSetter = propSetters?.[key]
    if (propSetter == null) {
      continue
    }
    const propValue = props[key]
    const previousPropValue = prevProps?.[key]
    if (propValue === previousPropValue) {
      continue
    }
    const isArray = Array.isArray(propValue)
    const wasArray = Array.isArray(previousPropValue)
    if (isArray && wasArray) {
      const sameArray = arePropArraysEqual(propValue, previousPropValue)
      if (sameArray) {
        continue
      }
    }
    propSetter(view, propValue, previousPropValue)
  }
  view.afterUpdate();
});
