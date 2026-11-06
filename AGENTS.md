<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture
- Shared UI lives in `src/components/infinite/` (AppShell, primitives); pages compose these instead of duplicating layout. Why: one consistent instrument-panel look.
- Browser persistence goes through `useLocalStorage` with a `parse*` validator per key. Why: hydration-safe and tolerant of corrupt stored data.
- Storage recovery validates before writing, verifies a raw backup for damaged data, and writes edits synchronously. Why: preserve originals and retain edits on immediate reload.
- Notebook storage uses an envelope with persisted note codes and a monotonic next-number counter. Why: identifiers remain stable and are not reused after deletion.
- Material entries are sample data with an open `properties` map keyed by `PropertyKey`. Why: new physical properties can be added without reshaping records.
- This web app is an interface prototype only; no physics/simulation code belongs here. Why: the game engine is planned separately (Python/Panda3D/Bullet).
