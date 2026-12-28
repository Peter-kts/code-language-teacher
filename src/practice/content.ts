// What the interview practice section asks, and what it looks for. Plain data, no logic.

export interface Question {
  /** What the question is really about, as a short name. */
  topic: string
  /** Ways an interviewer might ask it. Each practice picks one. */
  ask: string[]
  /** What a strong answer covers. */
  cover: string[]
}

export const QUESTIONS: Question[] = [
  {
    topic: 'A feature you owned end to end',
    ask: [
      'Tell us about a feature you owned from the first idea to production. What did you build in the front end, the back end and the database, and how did you test it?',
      'Walk us through the most complete feature you have shipped by yourself. Which decision mattered most?',
      'Describe a feature that touched every layer of an app. How did you know it was ready to release?',
    ],
    cover: ['The user problem in one sentence', 'One choice in the UI, one in the API, one in the data', 'What your tests protected', 'An option you turned down, and why'],
  },
  {
    topic: 'A multi-step AI workflow',
    ask: [
      'Describe a multi-step AI workflow you designed. How do the steps hand over to each other, and how do you check the output?',
      'Tell us about a time an AI workflow you set up went wrong. How did you find out, and what did you change?',
      'How do you stop an AI agent from shipping something broken? Use a real example.',
    ],
    cover: ['Say early if it was a personal project', 'What each step or agent does, and what it may not do', 'One real failure and the guardrail you added', 'Where a person still checks'],
  },
  {
    topic: 'Learning a new stack',
    ask: [
      'Our back end is NestJS and TypeScript. How would you get productive in it, coming from your current stack?',
      'What carries over from the back-end framework you know best to NestJS, and what would you have to learn?',
      'Tell us about a time you had to learn a new stack quickly. How did you avoid costly mistakes?',
    ],
    cover: ['Be plain about how much of it you have used', 'What carries over: controllers, services, validation, dependency injection', 'What differs: async code, types, the module system', 'Your first two weeks: a small fix, tests, code review'],
  },
  {
    topic: 'SQL and databases',
    ask: [
      'Tell us about a slow query or database problem you fixed. How did you find the cause?',
      'A list page gets slower every month. How would you work out why, and what would you try first?',
      'Describe a schema decision you made and what it cost you later.',
    ],
    cover: ['What you measured before changing anything', 'The query plan, the index or the extra queries', 'What the fix costs, such as slower writes', 'Which database you really used'],
  },
  {
    topic: 'Unclear requirements',
    ask: [
      'Tell us about a time the requirements were unclear. What did you do before writing code?',
      'Someone non-technical says a feature "feels wrong". How do you turn that into work?',
      'Describe an edge case nobody had thought of. How did you handle it with the team?',
    ],
    cover: ['The question you asked that changed the plan', 'The smallest version you showed first', 'What you chose not to build', 'How you knew it worked for them'],
  },
  {
    topic: 'A hard production bug',
    ask: [
      'Walk us through the hardest production bug you have fixed.',
      'Tell us about something you shipped that broke. What happened next?',
      'Tell us about shipping under a tight deadline. What did you cut, and what did you refuse to cut?',
    ],
    cover: ['The symptom, and who was affected', 'The first theory that turned out wrong', 'The real cause, and the proof', 'What stops it from happening again'],
  },
  {
    topic: 'What a customer really needs',
    ask: [
      'Tell us about a time talking to a user changed what you built.',
      'A customer asks for a feature you think is a mistake. What do you do?',
      'How do you help a customer whose problem you cannot reproduce?',
    ],
    cover: ['What they asked for, and what they needed', 'How you found out', 'What you built or declined', 'What happened afterwards'],
  },
  {
    topic: 'Working in a small, fast team',
    ask: [
      'You would be one of the first engineers in a new team. How do you decide what to work on?',
      'Why this kind of role, and why now?',
      'How do you keep quality up when the team is moving very fast?',
    ],
    cover: ['A time you picked the work yourself', 'What you do with no process in place', 'A specific reason, not a general one', 'What you would want to learn'],
  },
]

/** A row you score yourself on and Claude scores too. Names match RUBRICS in server/practice.mjs. */
export interface Criterion {
  name: string
  hint: string
}

export const ANSWER_CRITERIA: Criterion[] = [
  { name: 'Problem framing', hint: 'Said what the problem was and what you checked first' },
  { name: 'Trade-offs', hint: 'Named an option you turned down and what it would have cost' },
  { name: 'Depth', hint: 'Gave real limits, failures or numbers' },
  { name: 'Ownership', hint: 'Made clear what you decided, not only "we"' },
  { name: 'Clarity in the time', hint: 'Clear order, and finished before the limit' },
]

export const CODE_CRITERIA: Criterion[] = [
  { name: 'Root cause', hint: 'Fixes the cause for every case in the ticket' },
  { name: 'Fits the codebase', hint: 'Small, and follows the patterns already there' },
  { name: 'Types', hint: 'Precise types, nothing silenced' },
  { name: 'Tests', hint: 'Would fail if the problem came back' },
  { name: 'Easy to read', hint: 'A reviewer would accept it as it is' },
]

/** The four parts of a walkthrough, with the second each one should end by. */
export const PARTS: (Criterion & { until: number; say: string })[] = [
  { name: 'The problem', hint: 'What was wrong or missing, and the root cause', until: 20, say: 'What was wrong or missing, and the cause, in two sentences.' },
  { name: 'The change', hint: 'Walked through the diff in order, with reasons', until: 110, say: 'Go through the diff in the order the code runs. For each part say why, not only what.' },
  { name: 'The tests', hint: 'What each new test protects', until: 155, say: 'Show each new test and the mistake it would catch.' },
  { name: 'Checks and trade-offs', hint: 'How you know it works, and what you turned down', until: 180, say: 'Run the tests. Name what you turned down, and what you checked in code the AI wrote.' },
]

export interface Task {
  /** Also the name of its folder in practice-tasks and its zip in public/practice. */
  id: string
  kind: string
  title: string
  size: string
  minutes: number
  ticket: string[]
  rules: string[]
  /** Asked after the walkthrough until Claude has written questions about your own change. */
  followups: string[]
}

export const TASKS: Task[] = [
  {
    id: 'task-1-bug',
    kind: 'Bug fix',
    title: 'Employees are losing leave days twice',
    size: 'About 10 lines plus 2 tests',
    minutes: 45,
    ticket: [
      'Some employees are losing twice the days they asked for. Support traced a few of them to a manager double-clicking Approve. At least one case was two managers approving the same request at almost the same moment. We also found a rejected request that someone later approved.',
      'A request should only be approved once, and only while it is pending. A second approval should fail the way our other invalid status changes do.',
    ],
    rules: [
      'Keep the change small and add at least two tests.',
      'The repositories stand in for a real database, so treat every await on them as a network call.',
    ],
    followups: [
      'Two approvals arrive at the same moment. Walk through what happens now, step by step, and why only one can win.',
      'What happens if the app crashes after the request is approved but before the days are taken off? How would you handle that with a real database?',
      'Why did you put the check where you put it, instead of only disabling the button after the first click?',
    ],
  },
  {
    id: 'task-2-feature',
    kind: 'Feature',
    title: 'Filter and sort the employee list',
    size: 'About 30 lines plus 3 tests',
    minutes: 60,
    ticket: [
      'HR leads want to narrow the employee list and put it in order. Extend GET /employees with three optional query parameters: department (upper and lower case should not matter), sort (name or startDate) and order (asc or desc, asc by default).',
      'They must work together with the existing paging, and paging must stay reliable: nobody should show up on two pages or go missing between them. A bad value should get the same kind of 400 the endpoint already returns. Calls that do not use the new parameters must behave exactly as they do today.',
    ],
    rules: ['Follow the patterns already in the code, and do not add packages.', 'Add at least three tests, covering normal use and edge cases.'],
    followups: [
      'Two people have the same name and you sort by name. How do you make sure nobody appears on two pages?',
      'This sorts in memory. What would you change when the table has a million rows?',
      'Why reject a bad sort value with a 400 instead of ignoring it and using the default?',
    ],
  },
]

export const taskById = (id: string | undefined) => TASKS.find((t) => t.id === id)
