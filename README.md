# Aube MUI Peer Repro

This repro shows Aube importing a Bun lockfile but not recreating the missing
peer dependency materialization that Bun installs.

## Graph

```txt
app
  depends on @textea/json-viewer@4.0.1
```

`@textea/json-viewer@4.0.1` declares these peers:

```txt
@emotion/react = ^11
@emotion/styled = ^11
@mui/material = ^6
react = ^17 || ^18
react-dom = ^17 || ^18
```

Bun auto-installs the missing peers and records them in `bun.lock`.

## A/B

Run:

```sh
mise trust
./repro.sh
```

Bun:

```txt
bun install: succeeds
@textea/json-viewer can resolve @mui/material and the Emotion peers
```

Aube:

```txt
aube install: succeeds
@textea/json-viewer cannot resolve @mui/material or the Emotion peers
```

Manual inspect:

```sh
bun run inspect
aube run inspect
```

The inspector only calls `require.resolve` from `@textea/json-viewer`'s package
context. It does not import or execute `@textea/json-viewer`.

## Expected

When Aube imports Bun's lockfile, it should preserve the peer dependency
materialization Bun recorded for this edge:

```txt
app -> @textea/json-viewer@4.0.1
@textea/json-viewer -> @mui/material@6.5.0
@textea/json-viewer -> @emotion/react@11.14.0
@textea/json-viewer -> @emotion/styled@11.14.1
```

The current broken behavior is that Aube imports enough of the lockfile for
install to finish, but not enough of the peer link graph for
`@textea/json-viewer` to resolve the MUI and Emotion peers Bun materialized.
