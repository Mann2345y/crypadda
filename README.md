# CrypAdda

Crypto price tracker and news site. Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4, hosted on Vercel.

## Setup

Requires Node 24 LTS and Yarn 1.

```sh
nvm use
yarn install
cp .env.example .env.local   # then fill in both keys
yarn dev
```

| Variable | Used for |
| --- | --- |
| `RAPIDAPI_KEY` | Coin prices, history and market stats (Coinranking on RapidAPI) |
| `CRYPTOCOMPARE_API_KEY` | News |

Both are read on the server only. Never prefix them with `NEXT_PUBLIC_`.

## API calls

Every external call is listed in the `API` object in `src/constants/api.ts`, with its URL, parameters, cache time and response schema. Run one from a Server Component:

```ts
const { data } = await callApi(API.coins({ sort: "price", page: 2 }));
if (!data) return <LoadError what="coins" />;
```

`callApi` never throws. A failed call returns `data: null` and logs the reason on the server.

`data.coins` holds the list and `data.total` the number of coins available.

To add a call, describe its response with a Zod schema and add an entry to `API`.

## Structure

| Path | Contents |
| --- | --- |
| `src/app` | Routes, layout, loading and error screens |
| `src/constants` | API calls, plus sort, order and time options |
| `src/lib` | API runner, watchlist store, and number, price and time formatting |
| `src/Reusables` | Shared components |

## Deploying to Vercel

Import the repository, add both environment variables, and deploy. The framework is detected automatically, and the Node version comes from `engines` in `package.json`.
