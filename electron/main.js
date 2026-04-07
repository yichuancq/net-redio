/**
 * Electron 主进程：创建无边栏菜单的桌面窗口，生产环境加载打包后的 dist/index.html。
 */
const { app, BrowserWindow, Menu } = require('electron')
const path = require('path')

const isDev = !app.isPackaged

function createWindow () {
  const win = new BrowserWindow({
    width: 1120,
    height: 768,
    minWidth: 800,
    minHeight: 560,
    title: '网络收音机',
    backgroundColor: '#050608',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    },
    show: false
  })

  win.once('ready-to-show', () => {
    win.show()
  })

  if (isDev) {
    const devUrl = process.env.ELECTRON_DEV_URL || 'http://localhost:8080'
    win.loadURL(devUrl).catch(() => {
      win.loadURL('http://127.0.0.1:8080')
    })
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

app.whenReady().then(() => {
  // Windows/Linux 去掉默认菜单栏；macOS 仍保留系统菜单行为由平台决定
  if (process.platform !== 'darwin') {
    Menu.setApplicationMenu(null)
  }
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
