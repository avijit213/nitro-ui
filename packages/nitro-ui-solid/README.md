# nitro-ui-solid

Renders [Solid](https://www.solidjs.com) 1.9 components to NitroUI's native views. It reuses the native views and prop setters of `nitro-ui-renderer` and replaces the React reconciler with Solid's universal renderer.

## Setup

Install `nitro-ui-solid` and `solid-js` in the app, then select the framework in `app.json`:

```json
{ "name": "MyApp", "framework": "solid" }
```

Point TypeScript at Solid's JSX types in `tsconfig.json`:

```json
{ "compilerOptions": { "jsx": "preserve", "jsxImportSource": "solid-js" } }
```

Then write the app with Solid:

```tsx
import { createSignal } from 'solid-js'
import { registerApp, TapGestureRecognizer, Text, View } from 'nitro-ui-solid'

function App() {
  const [count, setCount] = createSignal(0)
  const tap = new TapGestureRecognizer()
  tap.onTap = () => setCount(count() + 1)
  return (
    <View layout={{ flex: 1, justifyContent: 'center', alignItems: 'center' }} gestureRecognizers={[tap]}>
      <Text fontSize={24}>Count: {count()}</Text>
    </View>
  )
}

registerApp(App)
```

## Differences from the React renderer

- Hooks return accessors: `useSafeAreaInsets()().top`.
- `ref` receives the native view when it is created.
- `TextInput` reads `multiline` and `defaultValue` once.
- A change restarts the app with the new bundle. There is no state-preserving hot reload yet.
- `List` reads `dataSource` and `horizontal` once.
- `nitro-ui-navigation` is not ported yet.
