import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import JavaScriptObfuscator from 'javascript-obfuscator'

function obfuscateProduction() {
  return {
    name: 'obfuscate-production',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== 'chunk') continue

        chunk.code = JavaScriptObfuscator.obfuscate(chunk.code, {
          compact: true,
          stringArray: true,
          stringArrayEncoding: ['base64'],
          stringArrayThreshold: 0.75,
          sourceMap: false,
        }).getObfuscatedCode()
      }
    },
  }
}

export default defineConfig({
  plugins: [vue(), obfuscateProduction()],
  build: {
    sourcemap: false,
  },
})
