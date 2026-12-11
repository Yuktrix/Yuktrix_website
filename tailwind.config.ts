import type { Config } from 'tailwindcss'

const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`

export default <Partial<Config>>{
  theme: {
    extend: {
      // Values live in assets/css/main.css
      colors: {
        page: token('page'), tint: token('tint'), sandal: token('sandal'), night: token('night'), raised: token('raised'),
        ink: token('ink'), soft: token('soft'), line: token('line'), edge: token('edge'), iris: token('iris'),
        action: { DEFAULT: token('action'), hover: token('action-hover'), text: token('action-text') },
        picked: { DEFAULT: token('picked'), text: token('picked-text') },
        loss: token('loss'), bad: token('bad'), good: token('good'), deepest: '#12163f',
      },
      fontFamily: { sans: ['"Archivo Text"', '"Noto Sans Tamil"', 'system-ui', 'sans-serif'] },
      borderRadius: { panel: '1.5rem' },
      boxShadow: { float: '0 18px 50px -18px rgb(18 22 63 / 0.35)' },
      transitionTimingFunction: { DEFAULT: 'cubic-bezier(.2,.8,.2,1)' },
    },
  },
}
