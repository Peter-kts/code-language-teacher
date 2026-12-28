// The passcode that lets this browser spend the server's Claude credits. The chat and the
// interview practice feedback share it, so it is asked for once.

const PASSCODE_KEY = 'chat-passcode'
// With storage blocked, the passcode still works until the page reloads.
let entered = ''

export function loadPasscode(): string {
  try {
    return localStorage.getItem(PASSCODE_KEY) ?? entered
  } catch {
    return entered
  }
}

export function savePasscode(value: string) {
  entered = value
  try {
    localStorage.setItem(PASSCODE_KEY, value)
  } catch {
    // kept in memory above
  }
}

/** The header the server checks. URI-encoded, since headers can't carry every character. */
export const passcodeHeader = (passcode: string) => ({ 'x-chat-passcode': encodeURIComponent(passcode) })
