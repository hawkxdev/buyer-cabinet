import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueRouter from 'vue-router/vite'
import ui from '@nuxt/ui/vite'

export default defineConfig({
  base: process.env.VITE_BASE_PATH || './',
  resolve: {
    tsconfigPaths: true
  },
  plugins: [
    vueRouter({
      dts: 'src/route-map.d.ts',
      caseSensitive: true
    }),
    vue(),
    ui({
      ui: {
        colors: {
          primary: 'teal',
          success: 'emerald',
          warning: 'amber',
          neutral: 'stone'
        }
      }
    })
  ]
})
