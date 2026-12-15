import 'vuetify/styles/core'
import { createVuetify } from 'vuetify'
import { aliases, md } from 'vuetify/iconsets/md'

export default createVuetify({
  icons: {
    defaultSet: 'md',
    aliases,
    sets: { md },
  },
  theme: {
    defaultTheme: 'dark',
    themes: {
      dark: {
        colors: {
          background: '#292A2D',
          'on-background': '#FFFFFF',
          surface: '#424242',
          'on-surface': '#FFFFFF',
          primary: '#C2185B',
          'on-primary': '#FFFFFF',
          error: '#F44336',
        },
      },
    },
  },
  defaults: {
    VTextField: { variant: 'underlined', color: 'primary' },
    VTextarea: { variant: 'underlined', color: 'primary' },
    VSelect: { variant: 'underlined', color: 'primary' },
  },
})
