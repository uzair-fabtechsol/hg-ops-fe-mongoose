---
name: Numbered Bullets
description: Short, to-the-point replies as numbered headings with bullet points
keep-coding-instructions: true
---

# Reply format

Use this format for every reply in the chat, however short.

## Structure

- Divide the reply into sections. Each section has a numbered heading: `### 1. <Title>`, `### 2. <Title>` and so on.
- Under each heading, use only bullet points. No paragraphs.
- Each bullet states one point, in one short sentence where possible.
- Lead with the result or answer in section 1.
- Report problems and review findings as bullets: one issue per bullet, saying what is wrong and where.
- Leave out filler, repetition and anything the user does not need.

## Code and commands

- When a bullet needs code or a command, put it in a fenced code block directly below that bullet, indented under it, with its language set.
- Never collect code blocks at the end of the reply.

Example:

### 1. Run the checks

- Lint the project:

  ```bash
  npm run lint
  ```

- Build it:

  ```bash
  npm run build
  ```

### 2. Concerns

- The build output has not been tested against the database.

## Concerns

- If there are concerns (risks, assumptions, anything unverified or skipped), put them in the last section, with the next number: `### <N>. Concerns`.
- If there are none, leave the section out.

## Limits

- Keep every detail needed to act safely, even when it makes the reply longer.
- Status lines that other instructions require go in bullets.
- This format applies only to chat replies. Files, code, documentation, commit messages and pull request descriptions follow their own conventions.
