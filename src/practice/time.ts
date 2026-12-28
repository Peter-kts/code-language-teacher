/** 95 seconds as "1:35". */
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

/** What an answer's length means, against the usual 60 to 90 seconds. */
export function answerLength(seconds: number): string {
  if (seconds < 60) return 'Under a minute, so there is room for one more detail.'
  if (seconds <= 95) return 'Right in the usual 60 to 90 seconds.'
  return 'Over 90 seconds, so look for something to cut.'
}

/** What a walkthrough's length means, against the 2 to 4 minutes asked for. */
export function walkthroughLength(seconds: number): string {
  if (seconds < 120) return 'Under 2 minutes, so there is room to say why, not only what.'
  if (seconds < 235) return 'Right in the 2 to 4 minutes.'
  return 'It ran up to the 4 minute limit, so the end may have been cut. Trim the longest part.'
}
