/// <reference path="./babel-preset-solid.d.ts" />
import { transformAsync } from '@babel/core'
import solid from 'babel-preset-solid'
import type { Plugin } from 'rolldown'

/** Compiles the JSX in the app's own code to Solid's universal renderer calls into nitro-ui-solid. */
export function solidJsx(): Plugin {
  return {
    name: 'nitro-solid-jsx',
    async transform(source, id) {
      if (id.includes('/node_modules/') === true || /\.[jt]sx$/.test(id) === false) return
      // Babel only replaces the JSX. Rolldown removes the TypeScript syntax afterwards.
      const result = await transformAsync(source, {
        filename: id,
        babelrc: false,
        configFile: false,
        sourceMaps: true,
        parserOpts: { plugins: ['jsx', 'typescript'] },
        presets: [[solid, { generate: 'universal', moduleName: 'nitro-ui-solid' }]],
      })
      if (result?.code == null) throw new Error(`The Solid JSX transform returned no code for ${id}.`)
      return { code: result.code, map: result.map }
    },
  }
}
