# Seldom

For things that happen seldom: a reminder app for rare events.

Learning project: built screen by screen from the Figma file (page "v1 — English").

## Run it

```bash
npm install
npm run dev
```

## Where things live

- `src/styles/tokens.css`: colors, spacing and text styles, copied from the Figma variables
- `src/screens/`: one file per screen
- `src/components/`: pieces reused across screens (reminder card, bottom bar)
- `src/data/reminders.ts`: sample reminders, until real storage exists

## Built so far

- Reminder list: this month's reminders, an "Earlier" group that collapses, complete with Undo
