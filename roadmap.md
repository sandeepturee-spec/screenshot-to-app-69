# BK RIYA first version

## Approved free Gemini alternative

- [x] Address free-only use: no paid fallback, explain quotas and require a billing-disabled Google AI Studio project
- [x] Replace text inference with authenticated Gemini free-tier integration, without paid fallback
- [x] Add foreground Hindi voice using Gemini replies and device speech, preserving existing Live implementation
- [x] Test chat/voice errors, context and microphone cleanup (24 focused tests pass; signed-in mobile missing-key flow preserves draft/history and reports no runtime errors)
- [ ] Verify real Gemini replies and audible Android voice — API key not supplied; secure form was dismissed; real phone required for audible verification

## Long-term memory upgrade

- [x] Consent-based private memory storage and owner-only access
- [x] Memory settings: view, add, edit, delete and save selected chat details
- [x] Supply approved memories to future text, Live voice and delegated voice answers
- [x] Verify consent, sensitive consent, account isolation, mobile management, reload and deletion
- [ ] Live AI recall verification — blocked by unavailable AI credits; server-side approved-fact read tests pass, audible voice also requires a microphone-enabled device

## Voice and Chat payment diagnosis

- [x] Check AI credit availability (0 spendable), configured managed key and recent requests (no recent Gateway/deployed records available; pending generations cannot be confirmed)
- [x] Replace raw payment errors with actionable Hindi messages without changing voice transport
- [x] Offer Gemini's limited free tier with privacy warning; switching requires user choice and a securely supplied Google AI API key, no paid service activated
- [x] Verify real Chat HTTP 402 with preserved input; recovery-only simulated retest verifies reload history; voice payment cleanup unit test passes
- [ ] Restore working AI replies and audible voice — blocked by available credits or user's approved alternative API key; real-device microphone/media verification remains required

## Existing release checklist

- [x] Dashboard and mobile navigation
- [x] Warm girlfriend-like AI companion personality with clear AI identity
- [x] Secure AI text chat — separate topic URLs, browser-only history, two-topic reload and context checks
- [x] Private account, persistent tasks, notes, goals and settings
- [x] BK Brand manager and chapter-based learning center
- [x] Manifest-only PWA and permission-rule tests
- [x] Secure AI configuration and feature testing guide
- [x] Mobile phone assistance limited honestly to message drafts; native controls not claimed
- [ ] Audible voice end-to-end verification — blocked by sandbox WebRTC ICE gathering (zero candidates); requires a real microphone-enabled Android/network environment
- [x] Recheck mobile dashboard and authenticated chat at 384 × 679; fix oversized chat orb and obscured primary controls
- [x] Diagnose voice startup; show actionable Hindi errors and explicit retry; verify microphone cleanup without creating a paid session
- [x] Publish with user approval and verify hosted dashboard, authenticated AI chat, history reload, Live upgrade and auth rejection
- [x] Permanent creator/owner identity for chat and voice (Mr Badal; Lovable only platform)
- [x] Android preparation: existing branded icon, Chrome splash metadata, manifest, guarded generateSW configuration and Chrome installation guide
- [x] Verify mobile installation screens, offline safeguards, authenticated chat reload and voice startup/playback recovery tests
- [ ] Publish Android revision and verify generated /sw.js, real offline reopening and installed launch — waiting for publication approval; published /sw.js still returns 404
