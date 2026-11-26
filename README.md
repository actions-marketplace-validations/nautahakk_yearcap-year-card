# Yearcap Year Card

Put your GitHub year in review on your profile README. The card shows your contributions, longest streak, best month and top languages, and links to your full story on [yearcap.co/github](https://yearcap.co/github).

It reads only your public GitHub profile. It's free, and you don't need an account.

## Setup

1. Open your profile repository (the one named after your username, like `octocat/octocat`).
2. Add these two lines to `README.md` where you want the card. If you skip this step, the card goes at the bottom.

   ```html
   <!-- yearcap:start -->
   <!-- yearcap:end -->
   ```

3. Add `.github/workflows/yearcap.yml`:

   ```yaml
   name: Yearcap year card
   on:
     schedule:
       - cron: '0 6 * * 1' # every Monday
     workflow_dispatch:
   permissions:
     contents: write
   jobs:
     card:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
         - uses: nautahakk/yearcap-year-card@v1
   ```

4. Open the **Actions** tab, pick **Yearcap year card** and click **Run workflow**. The card shows up in your README a few seconds later, and it refreshes every Monday.

## Options

| Input | Default | What it does |
|---|---|---|
| `username` | the repository owner | Whose year to show |
| `readme` | `README.md` | Which file to update |
| `width` | `600` | Card width in pixels |
| `commit_message` | `Update Yearcap year card` | Message for the commit |

```yaml
- uses: nautahakk/yearcap-year-card@v1
  with:
    width: 480
```

## Outputs

`story` (link to your full story), `image` (link to the card image) and `changed` (`true` when the README was updated).

## Just want the card once?

Make your story at [yearcap.co/github](https://yearcap.co/github), tap **README card** on the last slide, and paste it into your README.

## About

Made by Róbert N. [Yearcap](https://yearcap.co) makes year-in-review stories for every user of an app, from one spreadsheet. Built with help from Claude.

MIT license.
