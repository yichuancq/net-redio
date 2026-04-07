const { defineConfig } = require('@vue/cli-service')

// Electron 用 file:// 打开 dist 时需相对资源路径；Web 开发/部署仍用 '/'
const publicPath =
  process.env.ELECTRON_BUILD === '1' ? './' : '/'

module.exports = defineConfig({
  publicPath,
  // 勿对全部 node_modules 转译：hls.js 体积大，会触发 Babel deoptimise 警告并在页面上显示「Compiled with problems」
  transpileDependencies: false,
  devServer: {
    client: {
      overlay: {
        warnings: false,
        errors: true
      }
    }
  }
})
