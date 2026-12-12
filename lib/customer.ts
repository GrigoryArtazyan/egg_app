const PHONE_KEY = 'egg_customer_phone'
const NAME_KEY = 'egg_customer_name'

export function rememberCustomer(phone: string, name: string) {
  try {
    localStorage.setItem(PHONE_KEY, phone)
    localStorage.setItem(NAME_KEY, name)
  } catch {
    /* ignore */
  }
}

export function recalledPhone() {
  try {
    return localStorage.getItem(PHONE_KEY) ?? ''
  } catch {
    return ''
  }
}

export function recalledName() {
  try {
    return localStorage.getItem(NAME_KEY) ?? ''
  } catch {
    return ''
  }
}
