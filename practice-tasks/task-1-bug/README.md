# Task 1: employees are losing leave days twice

**Type:** bug fix, about 10 lines plus tests. Aim for 45 minutes.

## The ticket

> Some employees are losing twice the days they asked for. Support traced a few of
> them to a manager double-clicking **Approve**. At least one case was two managers
> approving the same request at almost the same moment. We also found a rejected
> request that someone later approved.
>
> A request should only be approved once, and only while it is pending. A second
> approval should fail the way our other invalid status changes do.

## Rules

- AI tools are allowed.
- Keep the change small. Don't restructure the project.
- Add at least two tests.
- The repositories stand in for a real database. Treat every `await` on them as a network call.

## Steps

```
npm install
npm test
```

Fix it, then:

```
npm run score
```

That checks your work and writes `practice-report.md`. Drop that file into the Interview section of the app to go through the results.
Your starting point is tagged `start`, so `git diff start` shows everything you changed.
