// Vercel serverless function: feedback for the interview practice section.
// Uses the same ANTHROPIC_API_KEY and CHAT_PASSWORD as the chat.
import { handlePractice } from '../server/practice.mjs'

export const config = { maxDuration: 120 }

export default handlePractice
