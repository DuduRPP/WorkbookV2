# Project testing

Run `npm ci`, `npm run lint`, `npm run check`, `npm test`, `npm run validate`, `npm run build`, `npm run build:fixture`, and `npm run test:e2e`. Install Playwright Chromium first. Vitest covers content validation, paths and progress; Playwright exercises the fixture build and browser interactions. The fixture build is separate from production output. CI runs the same checks before a Pages deployment.
