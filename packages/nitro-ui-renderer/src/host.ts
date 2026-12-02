/// <reference path="./assets.d.ts" />

// The renderer without React: native views, their prop setters, and the app-facing native APIs.
// Other UI frameworks build their renderer on this entry.
import './components/Image/Image'
import './components/MaskedViewHost'
import './components/ScrollViewContent'
import './components/ScrollViewHost'
import './components/Text'
import './components/TextInput/TextInputHost'
import './components/View'

export { createHostView, setHostViewProp } from './hostViews'
export { getViewLayoutNode } from './getViewLayoutNode'
export { getTaskColorScheme, subscribeToColorScheme } from './Appearance'
export type { ReconcilerElementType } from './types/NitroUIReconcilerHostConfig'
export type { ViewDefinitionMap, ViewPropsMap } from './types/ViewPropsUpdater'
export type { View as NativeView } from './specs/View.nitro'

export { Application, ViewController, Window, WindowScene } from './hybrids'
export type { ViewController as ViewControllerRef } from './specs/ViewController.nitro'
export { processColor, type ColorValue } from './ColorValue'
export { Appearance, type ColorSchemeName, type ColorSchemeOverride } from './Appearance'
export { Keyboard, type KeyboardDismissOptions } from './specs/Keyboard.nitro'
export type { ViewProps, ViewRef, SharedViewProps, StyleProps, BoxShadow, LinearGradientBackground } from './components/View'
export type { TextProps } from './components/Text'
export type { ScrollViewProps, ContentInsetAdjustmentBehavior } from './components/ScrollView'
export type { ImageProps, ImageStyleProps, DropShadow } from './components/Image/Image'
export type { TextInputProps } from './components/TextInput/TextInputProps'
export type { LayoutLength } from './types/LayoutStyleProps'
export type { FontAsset } from './types/FontAsset'
export type { Label } from './specs/Label.nitro'
export type { FontWeight, EllipsizeMode } from './specs/Label.nitro'
export type { ImageView } from './specs/Image/ImageView.nitro'
export type { MaskedView as NativeMaskedView } from './specs/MaskedView.nitro'
export type { ScrollView as NativeScrollView } from './specs/ScrollView.nitro'
export type { TextInput as TextInputRef } from './specs/TextInput/TextInput.nitro'
export type { TextInputChange } from './specs/TextInput/TextInputChange'
export type { TextInputEdit } from './specs/TextInput/TextInputEdit'
export type { Point3D, CornerCurve } from './specs/View.nitro'
export type { Corner } from './specs/Corner'
export type { ListenerSubscription } from './specs/ListenerSubscription'
export type { EdgeInsets } from './specs/EdgeInsets'
export type { TextRange } from './specs/TextRange'

// Gestures
export { GestureRecognizerState } from './specs/Gestures/GestureRecognizer.nitro'
export * from './specs/Gestures/TapGestureRecognizer.nitro'
export * from './specs/Gestures/PanGestureRecognizer.nitro'
export * from './specs/Gestures/LongPressGestureRecognizer.nitro'

// Animations
export { type Animator } from './specs/Animations/Animator.nitro'
export { AnimationCurve } from './specs/Animations/AnimationCurve'
