# Elevatore

- `client/` — React frontend bundled by esbuild with CSS modules
- `api/` — Deno web server (`Deno.serve`)

## Development

```sh
cd client && npm install
cd ../api && deno task dev
```

The Deno server runs on `:8777` and spawns the esbuild watcher, which writes bundle output to `api/client/`.

## Build (production)

```sh
cd client && npm install && deno task -c ../client/deno.json --allow-env --allow-read --allow-write=../api/client --allow-ffi=./node_modules --allow-run --allow-sys=uid build.ts
cd ../api && deno task start
```
