export const filters = [
  ['Normal', 'none'],
  ['B&W', 'grayscale(1)'],
  ['Sepia', 'sepia(1)'],
  ['Vintage', 'sepia(.5) contrast(1.2) brightness(.9)'],
  ['Vivid', 'contrast(1.6)'],
  ['Warm Glow', 'sepia(.3) saturate(1.4)'],
  ['Cool Wave', 'hue-rotate(180deg) saturate(1.2)'],
  ['Cyberpunk', 'hue-rotate(280deg) saturate(2) contrast(1.2)'],
]

export const themes = {
  Classic: ['#fff', '#312a43', '#726981', '#e2ddec'],
  Dark: ['#242033', '#ece6ff', '#c8bddc', '#524861'],
  Retro: ['#ffefbb', '#964b1e', '#996330', '#efbb65'],
  Blush: ['#ffdaea', '#913e66', '#945273', '#f1accb'],
  Lilac: ['#e3d7ff', '#60419b', '#6b5995', '#bcabeb'],
  Mint: ['#cef3e3', '#215946', '#417360', '#92d6bb'],
}

export const stickerPresets = [
  {
    category: 'Vibes & Sparkles',
    items: ['💖', '✨', '⭐', '🔥', '👑', '🎉', '📸', '⚡', '💫', '🌟', '💥', '🌈', '💎', '🎨'],
  },
  {
    category: 'Expressions',
    items: ['😎', '🥳', '🤪', '👀', '💯', '✌️', '🤟', '😇', '🤩', '🤖', '👽', '💀', '👻', '🙈'],
  },
  {
    category: 'Cute & Aesthetic',
    items: ['🐱', '🐶', '🎀', '🌸', '🧸', '🍓', '🦋', '🐰', '🐼', '🌻', '🌷', '🍒', '🐣', '🍉'],
  },
  {
    category: 'Party & Props',
    items: ['🕶️', '🎩', '👑', '🍾', '🎈', '🎁', '🍿', '🎧', '🎸', '🎤', '🍕', '🍩', '🧋', '🍦'],
  },
  {
    category: 'Retro & Y2K',
    items: ['👾', '🕹️', '📼', '📱', '💿', '🧿', '🍀', '🪩', '🔮', '🎲', '🎱', '🔥', '💖', '🚀'],
  },
]
