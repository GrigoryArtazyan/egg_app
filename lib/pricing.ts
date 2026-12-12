export const SALMON_PRICE = 24
export const TRAY_PRICE = 22
export const TRAY_DEAL_PRICE = 20
export const TRAY_DEAL_MIN = 2
export const DOZEN_PRICE = 10

export function eggTotal(trays: number, dozens: number) {
  const trayUnit = trays >= TRAY_DEAL_MIN ? TRAY_DEAL_PRICE : TRAY_PRICE
  return trayUnit * trays + DOZEN_PRICE * dozens
}

export function eggCount(trays: number, dozens: number) {
  return trays * 30 + dozens * 12
}

export function orderTotal(trays: number, dozens: number, salmon = 0) {
  return eggTotal(trays, dozens) + salmon * SALMON_PRICE
}
