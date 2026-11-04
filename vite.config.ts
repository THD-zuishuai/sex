import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

// GitHub Pages 项目站点部署在 https://<user>.github.io/<repo>/ 下，
// 因此 base 必须与仓库名一致。这里读取环境变量，方便换仓库名时无需改代码。
export default defineConfig(({ mode }) => ({
  base: mode === 'development' ? '/' : process.env.VITE_BASE ?? '/sex/',
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  build: {
    target: 'es2019',
    chunkSizeWarningLimit: 1200
  },
  server: {
    host: true,
    port: 5173
  }
}))
