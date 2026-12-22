# SEU Ember

A pixel art theme for the Claude desktop app, set on Southeastern University's campus. A small flame named Ember strolls over the rooftops along the top of the message box, and full campus scenes can fill the space behind the chat.

See the [storyboard](https://cjtessler.github.io/seu-ember-theme/), with every scene playing.

This is an unofficial fan project, not made or endorsed by Southeastern University. It uses no SEU logos.

![Ember by the bonfire](gifs/ember-bonfire.gif)

## Install

In a terminal session of Claude Code:

```
/plugin install seu-ember --marketplace cjtessler/seu-ember-theme
```

From a shell:

```
claude plugin install seu-ember --marketplace cjtessler/seu-ember-theme
```

In the desktop app: click + next to the prompt box, then Plugins, Add marketplace with `cjtessler/seu-ember-theme`, then Add plugin.

## Commands

| Command | What it does |
|---|---|
| `/ember bar` | The small campus on the message box (the default) |
| `/ember campus` | The long campus walk behind the chat |
| `/ember chapel` | One stop behind the chat: `bonfire`, `welcome`, `chapel`, `buena-vida`, `library`, `union` or `victory` |
| `/ember next` | The next stop |
| `/ember stay`, `/ember roam` | Keep the flame at a stop, or let it move on |
| `/ember night`, `/ember day`, `/ember auto` | Colors |

While Claude works, a small flame burns beside the "Working…" words, and a 🔥 sits in front of the chat's name in the sidebar. The 🔥 comes off when the reply ends. It starts with a chat's second message, and it leaves names you typed yourself alone. The app stops updating a chat's automatic name once the 🔥 has been on it.

## What's here

- `storyboard.html`: the storyboard, [hosted here](https://cjtessler.github.io/seu-ember-theme/). `index.html` sends visitors to it.
- `gifs/`: three looping clips to share.
- `seu-ember/`: the theme itself, a Claude Code plugin.
- `art/`: the code that draws everything and makes the storyboard's sounds. It needs Node and nothing else.

## Changing the art

Run these from `art/`:

```
node build.mjs ../seu-ember
node storyboard.mjs
node gif.mjs
```

The first writes the scenes into the theme, the second rebuilds the storyboard, and the third rebuilds the clips. To check the theme, run `claude plugin test seu-ember` from the top folder.
