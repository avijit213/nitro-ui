export { registerApp, renderRoot } from './renderRoot'
export * from './components'
export { TextInput, type TextInputProps } from './TextInput'
export { RootContext as ViewControllerContext, useColorScheme, useKeyboardInset, useRootContext, useSafeAreaInsets } from './hooks'
export { createNode, requestLayout, type NitroNode, type TextNode } from './renderer'

// Compiled Solid JSX imports these.
export { createComponent, createElement, createTextNode, effect, insert, insertNode, memo, mergeProps, setProp, spread, use } from './renderer'

export {
  AnimationCurve,
  Appearance,
  Application,
  GestureRecognizerState,
  Keyboard,
  LongPressGestureRecognizer,
  PanGestureRecognizer,
  processColor,
  TapGestureRecognizer,
  ViewController,
  Window,
  WindowScene,
} from 'nitro-ui-renderer/host'
export type {
  Animator,
  BoxShadow,
  ColorSchemeName,
  ColorSchemeOverride,
  ColorValue,
  ContentInsetAdjustmentBehavior,
  Corner,
  CornerCurve,
  DropShadow,
  EdgeInsets,
  EllipsizeMode,
  FontAsset,
  FontWeight,
  ImageStyleProps,
  KeyboardDismissOptions,
  LayoutLength,
  LinearGradientBackground,
  ListenerSubscription,
  NativeView,
  Point3D,
  StyleProps,
  TextInputChange,
  TextInputEdit,
  TextInputRef,
  TextRange,
  ViewRef,
} from 'nitro-ui-renderer/host'
