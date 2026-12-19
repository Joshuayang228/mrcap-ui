// 使用未舍入的 sRGB 对比度做判断，只在展示时格式化。
export const textRoles = [['text', '正文'], ['muted', '辅助文字'], ['accentFg', '强调文字']] as const
export const surfaces = [['app', '页面'], ['panel', '面板'], ['card', '卡片']] as const
export const minimumContrast = 4.5

function luminance(hex: string) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error('需要六位十六进制颜色 ' + hex)
  const [r, g, b] = [1, 3, 5].map(offset => {
    const channel = parseInt(hex.slice(offset, offset + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(foreground: string, background: string) {
  const a = luminance(foreground)
  const b = luminance(background)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}
