import WebApp from '@twa-dev/sdk'

export const initTelegramWebApp = () => {
  if (typeof window !== 'undefined') {
    const webApp = WebApp
    webApp.ready()
    webApp.expand()
    
    // Применяем тему Telegram
    if (webApp.colorScheme === 'dark') {
      document.documentElement.style.setProperty('--tg-theme-bg-color', webApp.themeParams.bg_color || '#212121')
      document.documentElement.style.setProperty('--tg-theme-text-color', webApp.themeParams.text_color || '#ffffff')
      document.documentElement.style.setProperty('--tg-theme-hint-color', webApp.themeParams.hint_color || '#707579')
      document.documentElement.style.setProperty('--tg-theme-link-color', webApp.themeParams.link_color || '#3390ec')
      document.documentElement.style.setProperty('--tg-theme-button-color', webApp.themeParams.button_color || '#3390ec')
      document.documentElement.style.setProperty('--tg-theme-button-text-color', webApp.themeParams.button_text_color || '#ffffff')
      document.documentElement.style.setProperty('--tg-theme-secondary-bg-color', webApp.themeParams.secondary_bg_color || '#181818')
    } else {
      document.documentElement.style.setProperty('--tg-theme-bg-color', webApp.themeParams.bg_color || '#ffffff')
      document.documentElement.style.setProperty('--tg-theme-text-color', webApp.themeParams.text_color || '#000000')
      document.documentElement.style.setProperty('--tg-theme-hint-color', webApp.themeParams.hint_color || '#999999')
      document.documentElement.style.setProperty('--tg-theme-link-color', webApp.themeParams.link_color || '#2481cc')
      document.documentElement.style.setProperty('--tg-theme-button-color', webApp.themeParams.button_color || '#2481cc')
      document.documentElement.style.setProperty('--tg-theme-button-text-color', webApp.themeParams.button_text_color || '#ffffff')
      document.documentElement.style.setProperty('--tg-theme-secondary-bg-color', webApp.themeParams.secondary_bg_color || '#f1f1f1')
    }
  }
}

export const getTelegramUser = () => {
  if (typeof window !== 'undefined') {
    const webApp = WebApp
    return webApp.initDataUnsafe?.user || null
  }
  return null
}

