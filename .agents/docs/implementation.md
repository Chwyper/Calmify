# Implementation log: what was built and how it works

Companion to `task.md` (what is left), `architecture.md` (the design) and `PRD.md` (the requirements). This file records
the work done in the `chat-bot` branch on 2026-12-23, one section per task, with the reason and the check that proves it.

Prose is English; identifiers, KB data and user-facing chatbot messages stay Indonesian (NFR-08).

## How the pieces fit together

```mermaid
flowchart LR
  C[Client] -->|"POST /api/chat {pesan, state}"| R[api/routers/chat.py]
  R -->|validate state| D[dialog.langkah]
  D --> S[safety.deteksi_krisis]
  D --> N[nlp.LexiconExtractor]
  D --> E[engine.jalankan_diagnosa]
  R -->|"krisis flag"| K[convert.krisis_out: P12 contacts from KB]
  D -->|"Balasan: teks, state, hasil, krisis"| R
  R -->|"ChatOut"| C
```

The server stores nothing. Every request carries the conversation state, the server validates it, computes one step and
returns the new state (decision D-8). Nothing the user types is logged or printed.

## Commits, in order

| Commit | Tasks | Summary |
|---|---|---|
| `3703bfa` | T-001 | Synced three crisis phrases into the KB so the guard test passes |
| `8a25e67` | T-011, T-012, T-013 | Three NLP bugs fixed, three regression scenarios added |
| `42c586b` | T-020, T-002, T-003 | Chatbot state machine, `/api/chat`, crisis escalation, log-privacy tests |
| `51b9902` | T-021 | Verification question chosen by largest score gain |
| `7ccb6a2` | T-033 | Category tree + DFS with gating |
| `9bc4479` | T-041 | `durasi_min` removed (D-6) |
| `eb7adcd` | T-042 (README part) | README limits section |
| `d0aef6a` | T-014 | 45 noise keywords removed |
| `26b49ea` | T-063 | Warnings check, this document, task board |

## T-001: crisis phrase list vs KB (`3703bfa`)

`safety/crisis.py` cannot import `kb` (module boundary), so its phrase list `FRASA_G71` is a copy that
`test_phrase_list_matches_builtin_keywords` keeps equal to the G71 keywords in `data/nlp/keywords/P12.json`.
Commit `2c12a2b` added `gak kuat hidup lagi`, `self-harm` and `self-harming` to the copy only, so that test failed.
They were added to P12/G71 with `asal: "tim"` and `bobot: 0.85` (the default the `nlp-keywords` skill recommends).

> [!WARNING]
> These three phrases have not been clinically reviewed (D-11 has no reviewer yet). They are kept because the project
> owner added them to the code, and they only widen detection. Someone should review them before release.

## T-011, T-012, T-013: NLP fixes (`8a25e67`)

All in `nlp/lexicon.py` and `data/nlp/rules.json`.

| Bug | Fix | Why it works |
|---|---|---|
| N1 `kurang` treated as negation ("kurang tidur" lost) | `kurang` removed from `negasi` in `rules.json` | It is data, not code; the negation list is read from the KB |
| N2 punctuation did not break negation ("tidak pusing. susah tidur" lost "tidur") | `_is_negated_in_context` tokenises with `[.,?!;]\|[^\s.,?!;]+` | `pusing.` becomes `pusing` + `.`, and `.` is in `batas_konteks`, so negation stops at it |
| N3 "susah" fuzzy-matched keyword "sua" (false G49) | Keywords shorter than 5 letters are excluded from the fuzzy list | Token length was already limited to 5+; now both sides are |

New scenarios 31 to 33 in `tests/data/nlp_scenarios.json` reproduce each bug. Scenarios S04, S06 and S13 started
passing as a side effect of N2, so their `xfail` entries were removed (strict xfail forces this). Still expected to fail:
S10 (time contradiction), S11 (compound word `sakitkepala`) and S27 (letter spam).

## T-020 and T-002: chatbot (`42c586b`)

`dialog/chat.py` holds one pure function: `langkah(state, pesan, kb, extractor) -> Balasan`.

Order of work for each message:

1. `deteksi_krisis(pesan)` on the raw text, before anything else, no network. Result: `sinyal`.
2. Empty message: ask for a story.
3. If a verification question is pending and the reply is a short yes/no (3 words or fewer), apply it:
   yes sets that symptom to CF 0.8, no adds nothing. Any other text cancels the question and is processed as normal text.
4. Otherwise `extractor.extract(text)` and merge into memory keeping the maximum CF per symptom.
5. If nothing was extracted and there is no crisis signal: greeting reply, or "finish" words (`selesai`, `sudah`,
   `udah`, `cukup`, `itu saja`) with memory go straight to a result, or "noted, anything else?", or "did not catch it".
6. Run `jalankan_diagnosa` on the whole memory. `krisis = sinyal or P12 in results`.
7. If top-1 is below 85% or matched fewer than 3 symptoms, and no crisis signal, and fewer than 2 questions were
   asked, ask one verification question (T-021 picks which).
8. Otherwise return the final result and an empty state (fix N6: old system kept memory).

Safety rules enforced here (`safety-crisis-layer` skill):

- A crisis signal skips all verification questions.
- The final `hasil` is `[top-1] + [P12 if present]`, so top-1 can never hide P12.
- The reply text for a crisis contains no phone numbers. Contacts are attached by the API from the P12 KB entry
  (`api/convert.krisis_out`), not typed from memory.
- Crisis works with a fake extractor that finds nothing (test `test_crisis_signal_skips_questions_and_flags_crisis`).

API layer (`api/routers/chat.py`, `api/schemas.py`, `api/convert.py`):

- `POST /api/chat` body `{pesan (max 1000 chars), state?}`; reply `{balasan, state, hasil[], krisis?}`.
- `ChatStateModel` validates: symptom codes match `G\d{2}`, CF in (0, 1], at most 70 asked, at most 2 verifications;
  the router also rejects codes that are not in the KB (HTTP 422). Bad input never causes a 500.
- `POST /api/chat/reset` returns an empty state.
- `api/convert.py` now holds `hasil_out` and `krisis_out`, shared with `assessment.py` (a pure refactor, same JSON).
- The extractor is built once at startup (`app.state.extractor`) and injected with `get_extractor`.

## T-003: log privacy (`42c586b`)

There was no logging of user text in the new code to begin with, so this task is mostly a guard:
`tests/api/test_chat_api.py` sends a unique marker through `/api/chat` and `/api/assessment/diagnose`, then asserts it is
absent from `caplog`, stdout and stderr; another test AST-scans `src/calmify` and fails on any `print()` call.

## T-021: verification question (`51b9902`)

`_pilih_pertanyaan` looks at the top 3 diagnoses. For every symptom not yet known or asked, it re-runs the engine for that
one diagnosis with the symptom set to 0.8 and measures the gain in `keyakinan`. The symptom with the largest gain wins;
ties go to the higher-ranked diagnosis, then to KB order. It is deterministic, never repeats a symptom and respects the
cap of two questions.

## T-033: tree and DFS (`7ccb6a2`)

`engine/tree.py` `jalankan_pohon(kb, user_inputs) -> HasilPohon(hasil, kunjungan)`. It walks Category, then its
Diagnoses, then evaluates each. A category is skipped when none of its symptoms were answered, except a category that
contains a diagnosis with `kritis=true` (P12), which is always visited. Because diagnoses with no matched symptom are not
returned anyway, the ranking is identical to the flat scan (tested against five input sets); what is new is the visit trace.

> [!NOTE]
> It is not wired into the API or dialog because the output would be the same. Mayor/minor gating (T-031) needs D-1.

## T-041: schema (`9bc4479`)

D-6 default is "durasi ditiadakan". `durasi_min`, `Durasi` and `SatuanDurasi` were removed from `kb/models.py`, the 12
diagnosis files, `scripts/legacy_export.py` and `architecture.md` section 5. Every value was `null`, so no clinical data
was lost.

## T-042 (partial), T-014, T-063

- T-042: README has a "Keterbatasan" section. The UI part waits for the frontend tasks.
- T-014: 45 of the 202 `tidak_terlacak` keywords were removed, none from P12 (safety rule: no detection cuts without
  approval). Reasons:
  - Indonesian stopwords per `saka`: `besar dapat lebih masa serta yakin`.
  - Mapped to 4 or more symptoms, so they match almost anything: `tubuh orang aktivitas bicara putus`.
  - Stem fragments that are not words: `amer bisi car dak har iod jal pel rap rgu rsa sua`.
  - Kept for human review: the other 157 entries (including P12's), and `asa`, `gaul`, `nila`, `kepal`.
  - All 33 NLP scenarios gave the same result before and after. Keyword count: 925 to 880.
- T-063: `pytest -W default` on the API tests shows no deprecation warnings with the locked versions, so there was nothing
  to suppress. Re-check when `fastapi`, `starlette` or `httpx` are upgraded.

## Not done, and why

| Task | Reason |
|---|---|
| T-004 | Needs a human to call or check each emergency number, and a named reviewer (D-11) |
| T-015, T-016, T-031, T-032, T-040, T-054 | Blocked on open decisions D-1 to D-5 and D-7; the rules forbid inventing clinical or provider values |
| T-017 | Optional embedding extractor; adds a model dependency nobody asked for |
| T-050 to T-056 | Frontend is being built by other team members (note in `task.md`) |
| T-060 | CI only runs on GitHub after a push or PR; nothing was pushed |
| T-061, T-062 | Need real GitHub handles and a hosting decision (D-5) |

## How to verify

```bash
cd backend
uv run pytest            # 138 passed, 3 xfailed (S10, S11, S27)
uv run ruff check . && uv run ruff format --check .
uv run uvicorn calmify.api.app:app --reload   # then POST http://127.0.0.1:8000/api/chat
```

Try it: `{"pesan": "kepala pusing dan susah tidur"}` returns a verification question and a `state`; send that `state` back
with `{"pesan": "iya"}` or `{"pesan": "sudah cukup"}`. `{"pesan": "aku pengen bunuh diri"}` returns `krisis` with the
P12 contacts.
