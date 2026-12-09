# My Ai Teacher

AI IELTS teacher for Android (Expo / React Native). Glass UI, level-adaptive practice, real-time voice speaking, bring-your-own-API-key.

## Build the APK (Expo EAS, cloud)

```bash
npm install
npm i -g eas-cli
eas login
eas init                                   # links the project to your Expo account
eas build -p android --profile preview     # -> downloadable .apk
```

`preview` produces an installable APK. `production` produces an AAB for Google Play.
Speech recognition is a native module, so Expo Go will not work: use the EAS build (or `eas build --profile development`).

## AI keys (Settings -> AI keys)

All providers use the OpenAI chat-completions protocol (streaming SSE).

| Preset | Base URL | Example model | Key |
|---|---|---|---|
| NVIDIA | `https://integrate.api.nvidia.com/v1` | `moonshotai/kimi-k3` | `nvapi-...` |
| Experiential Labs | `https://api.experientiallabs.ai/v1` | `gpt-6-luna` | `xpl_...` |
| Google Gemini | `https://generativelanguage.googleapis.com/v1beta/openai` | `gemini-2.5-flash` | `AIza...` |
| OpenRouter | `https://openrouter.ai/api/v1` | `google/gemini-2.5-flash` | `sk-or-...` |
| OpenAI | `https://api.openai.com/v1` | `gpt-4o-mini` | `sk-...` |
| Custom | any | any | any |

"Load models" calls `GET /models`; "Test" sends a one-word prompt. Keys are stored in the device's encrypted storage (expo-secure-store).

## Real-time speaking (Live tab)

Loop: microphone -> on-device/Google speech recognition (`expo-speech-recognition`) -> streaming LLM -> sentence-by-sentence TTS, so the teacher starts talking after the first sentence arrives.
- Needs: internet, microphone permission, Google speech service on the phone, a fast model (Gemini Flash, GPT mini, Llama on NVIDIA).
- Voice: phone TTS by default, or NVIDIA Magpie (Settings -> Voice) with automatic fallback.
- Not included yet: true speech-to-speech streaming (Gemini Live / OpenAI Realtime over WebSocket) and Uzbek speech recognition quality tuning.

## Structure

```
App.tsx                  tabs + navigation
src/lib/prompts.ts       teacher persona, level rules, IELTS modes, live-voice prompt
src/lib/llm.ts           streaming client, model list, test
src/lib/providers.ts     provider presets
src/lib/tts.ts           speech queue (device + NVIDIA Magpie), sentence splitter
src/screens/*            Onboarding, Home/Practice, Chat, Live, Progress, Settings
```
