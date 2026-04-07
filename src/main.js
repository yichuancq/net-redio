/**
 * 应用入口：挂载 Vue 根组件，加载全局主题 token 与布局样式。
 * Electron 以 file:// 打开 dist 时增加 netradio-desktop，用于铺满窗口等桌面端样式。
 */
import { createApp } from 'vue'
import App from './App.vue'
import './styles/net-tv-tokens.css'
import './styles/net-tv-global.css'

if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
  document.documentElement.classList.add('netradio-desktop')
}

createApp(App).mount('#app')
