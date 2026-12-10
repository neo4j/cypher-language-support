const ANSI_RESET = '\u001b[0m';

export enum ANSI_COLOR {
  black = '\u001b[0;30m',
  red = '\u001b[0;31m',
  green = '\u001b[0;32m',
  yellow = '\u001b[0;33m',
  blue = '\u001b[0;34m',
  purple = '\u001b[0;35m',
  cyan = '\u001b[0;36m',
  white = '\u001b[0;37m',
}

export function colorAnsi(str: string, color: ANSI_COLOR) {
  return `${color}${str}${ANSI_RESET}`;
}
