import type { Configuration } from 'electron-builder'

const config: Configuration = {
  appId: 'com.apihive.desktop',
  productName: 'ApiHive',
  copyright: 'Copyright © 2024 ApiHive Contributors',
  directories: {
    output: 'release',
    buildResources: 'resources',
  },
  files: ['dist/**', 'dist-electron/**'],
  win: {
    target: [{ target: 'nsis', arch: ['x64'] }],
    icon: 'resources/icon.ico',
  },
  mac: {
    target: [
      { target: 'dmg', arch: ['x64', 'arm64'] },
    ],
    icon: 'resources/icon.icns',
    category: 'public.app-category.developer-tools',
  },
  linux: {
    target: ['AppImage', 'deb'],
    icon: 'resources/icon.png',
    category: 'Development',
  },
  nsis: {
    oneClick: false,
    allowToChangeInstallationDirectory: true,
    installerIcon: 'resources/icon.ico',
    installerHeaderIcon: 'resources/icon.ico',
  },
}

export default config
