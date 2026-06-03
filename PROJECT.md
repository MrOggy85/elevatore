# Elevatore — Project Overview

## Purpose

A for-fun 2D elevator world simulator. The motivation comes from a curiosity about why real elevator dispatch systems make the decisions they do — especially the ones in dense Japanese buildings where the chosen car sometimes seems counterintuitive.

The goal is not to build a polished product. It is to have an interactive sandbox where different dispatch strategies can be observed and (eventually) compared on the same world.

## What it is

A **world simulator**, not a game with steering.

- The user sets up conditions (floors, elevators, people spawn rate).
- People appear on their own, call elevators, board, and exit.
- Elevators move on their own according to the dispatch algorithm.
- The user watches.

## Modes

- **Real-time** (default): the world ticks forward. People spawn at the configured rate, elevators respond, animations play.
- **Build**: a side panel opens with controls for `floors`, `elevatorCount`, `spawnRate`. The simulation pauses while build mode is active so changes don't fight ongoing movement.

## Architecture

Server-driven world.

- The Deno API owns the canonical world state and runs the tick loop (~10Hz).
- It streams full state snapshots to the client over Server-Sent Events (`/api/stream`).
- The client renders the snapshot. CSS transitions interpolate between snapshots so motion looks smooth despite the discrete tick.
- Build-mode edits and pause/resume go through `POST /api/config`.

Why server-side: one source of truth, reproducible runs, and a natural seat for the dispatch logic — which is the actual interesting axis of this project.

## Dispatch

**v1: nearest-idle.** When a call comes in, the idle elevator closest to the calling floor is assigned. If none idle, the elevator with the shortest queue wins, ties broken by distance.

The dispatcher is a single function with a small interface:

```ts
dispatch(world, call): elevatorId | null
```

So alternative strategies (SCAN, LOOK, FIFO, destination-dispatch, …) can be dropped in later and compared. Surfacing that comparison is the long-term direction.

## Visual style

- 2D side cross-section of the building. Floors stack vertically, elevator shafts run as columns to the right.
- People are drawn as stick-figure SVG with a small badge above their head showing their destination floor.
- Comic look: thin (`1.5px`) dark outlines on everything, rounded corners, friendly cream/pastel palette.
- Animations are CSS transitions driven by the tick state (elevator `translateY`, person `translateX`, door scale).

## Non-goals (v1)

- No save/load of worlds.
- No multi-user / multi-viewer synchronization.
- No realistic physics (acceleration curves, weight, etc.). Constant elevator speed is fine.
- No sound.
- No persistence across server restarts.
