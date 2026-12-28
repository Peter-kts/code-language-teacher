# Task 2: filter and sort the employee list

**Type:** feature, about 30 lines plus tests. Aim for 60 minutes.

## The ticket

> HR leads want to narrow the employee list and put it in order. Extend
> `GET /employees` with three optional query parameters:
>
> - `department`: only people in that department. Upper and lower case shouldn't matter.
> - `sort`: `name` or `startDate`.
> - `order`: `asc` or `desc`. It defaults to `asc`.
>
> They must work together with the existing paging, and paging must stay reliable:
> nobody should show up on two pages or go missing between them. A bad value should
> get the same kind of 400 the endpoint already returns. Calls that don't use the new
> parameters must behave exactly as they do today.

## Rules

- AI tools are allowed.
- Follow the patterns already in the code. Don't add packages.
- Add at least three tests, covering normal use and edge cases.

## Steps

```
npm install
npm test
```

Build it, then:

```
npm run score
```

That checks your work and writes `practice-report.md`. Drop that file into the Interview section of the app to go through the results.
Your starting point is tagged `start`, so `git diff start` shows everything you changed.
