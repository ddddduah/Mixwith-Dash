# MIXWITH dashboard

Open `index.html`, or run `python3 -m http.server 4173` here and go to http://localhost:4173. No build step.

**Read the design guide first:** open `design.html`. It shows the colours, fonts, shadows, buttons, dashboard parts and 18 extra widgets, each drawn live with code to copy.

> 이것은 회사 팀 대시보드입니다. 대시보드니까 멋진 애니메이션보다는 더 실용적으로, RAM을 덜 쓰게 만들어 주세요.

## Dashboard

- `src/events.js`: the company calendar. Edit this file to change what the dashboard shows.
- `src/tokens.css`: colours, shadows and the font. The dashboard and the design guide both use it.
- `src/style.css`: the look of each dashboard part.
- `src/app.js`: sign-in and the panels.
- `src/logo.js`: the logo as exact geometry, used by both the flat and the 3D version.
- `media/mixwith.mp4`: the 20-second MIXWITH company film (silent). It loads and plays full screen only when you click the corner logo.
- `film/`: the source of that film. The dashboard never loads it. To change the film, edit `film/film.js`, then follow the steps at the top of `film/render.py`.

## Design guide

- `design.html`, `design/page.js`, `design/page.css`: the guide page.
- `design/widgets.js`, `design/core.js`, `design/board.css`: the 18 widgets, their themes and icons, taken from The Board and put into Korean. The dashboard does not load these.
- `design/mount.js`: puts one widget on a page.
- `design/data.js`: made-up sample data for the guide.

Sign-in is a test version: it opens without any email or password. Connect a real login before putting private data here.
