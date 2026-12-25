# Phone tests

AI testers use the app on virtual phones like new users and report what gets in the way.
The tool is [mobile-agent-testers](https://github.com/pierridotite/mobile-agent-testers) (MIT). Its code is not copied
here: the workflow takes it at one fixed commit that was read first. To update it, read the changes, then change the commit
in `.github/workflows/phone-tests.yml`.

- `personas.json`: who tests and on which phone. `brief.md`: what is special about our app, added to the tool's brief.
- `results_public.pem`: encrypts the reports, because this repo's logs are public. The private half is never committed.
  When it is lost, make a new pair and replace this file; only old reports stay closed.
- Needs one secret, `CLAUDE_CODE_OAUTH_TOKEN` (from `claude setup-token`). Runs only by hand, by someone with write access.
- Limits: $3 and 400 turns per phone. A run uses the Claude plan's quota.
