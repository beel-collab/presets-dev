# How to help

Thank you for helping. You can report a problem, fix one, or suggest a new piece.

## Report a problem

Open an issue. Say which piece it is, what you did, what happened and what you expected. Add your browser, and a picture if it is about the look.

## Fix something

1. Run `npm install` and `npm run dev`, and open the piece at `http://localhost:3000/<name>`.
2. Change its file in `registry/components`, `registry/blocks` or `registry/screens`. If its props change, change its page in `registry/docs` too.
3. Look at it in light and dark, on a narrow window, and with the keyboard only.
4. Run `npm run lint`, `npm run types` and `npm test`.
5. Open a pull request with one change in it. Say what was wrong and how you checked it.

Before you build something large, open an issue first. Then nobody works for nothing.

## Rules for a piece

- It brings no content of its own. Texts, links and logos are props, and sample content is only in `registry/examples`.
- It uses the color variables, such as `bg-primary` and `text-muted-foreground`, and no fixed colors.
- It works with the keyboard and a screen reader, in light and dark, and with less motion.
- It does not start with a comment. The shadcn command drops it when someone installs the piece.
- Write your own code. Do not copy it from another library, even if its license allows that.
- Use plain, short English.

## What happens to your change

We work on presets.dev in another repository, which also has the website. We take your change over there, and it comes back here with the next update. So your pull request may be closed and not merged, although your change is in. We name you in the commit.

By sending a change, you agree that it is under the [MIT license](LICENSE).
