# Anıl Otomasyon

Anıl Otomasyon

## Claude becerileri

`.claude/skills/` klasöründe 30 beceri var (Aralık 2026'da limit tasarrufu için video, Shorts, tasarım ve sosyal medya dışındakiler kaldırıldı). Claude Code bu depoda açıldığında bunları otomatik olarak tanır. Aynı beceriler `anil-otomasyon` eklentisi olarak Claude hesabına da yüklüdür.

| Beceri | Kaynak |
|---|---|
| `banner-design` | nextlevelbuilder/ui-ux-pro-max-skill |
| `browser-automation` | alirezarezvani/claude-skills |
| `canvas-design` | anthropics/skills |
| `content-humanizer` | alirezarezvani/claude-skills |
| `ffmpeg` | digitalsamba/claude-code-video-toolkit |
| `hyperframes` | calesthio/openmontage |
| `hyperframes-animation` | calesthio/openmontage |
| `hyperframes-cli` | calesthio/openmontage |
| `hyperframes-core` | calesthio/openmontage |
| `hyperframes-creative` | calesthio/openmontage |
| `hyperframes-media` | calesthio/openmontage |
| `hyperframes-registry` | calesthio/openmontage |
| `image-enhancer` | ComposioHQ/awesome-claude-skills |
| `manim-composer` | calesthio/openmontage |
| `moviepy` | digitalsamba/claude-code-video-toolkit |
| `music-to-video` | calesthio/openmontage |
| `parody-short` | digitalsamba/claude-code-video-toolkit |
| `pulse` | alirezarezvani/claude-skills |
| `remotion-captions` | remotion-dev/skills |
| `remotion-maps` | remotion-dev/skills |
| `remotion-markup` | remotion-dev/skills |
| `remotion-render` | remotion-dev/skills |
| `remotion-studio` | remotion-dev/skills |
| `social-content` | alirezarezvani/claude-skills |
| `social-media-manager` | alirezarezvani/claude-skills |
| `video-content-strategist` | alirezarezvani/claude-skills |
| `video-design` | digitalsamba/claude-code-video-toolkit |
| `video-downloader` | ComposioHQ/awesome-claude-skills |
| `youtube-full` | alirezarezvani/claude-skills |
| `youtube-stats` | digitalsamba/claude-code-video-toolkit |

## Notlar

- Her becerinin lisansı kendi kaynak deposundaki lisanstır. anthropics/skills içindeki docx, pdf ve xlsx kaynağı açık (source-available) ama açık kaynak değil; sadece kişisel kullanım içindir.
- calesthio/openmontage kaynaklı beceriler (HyperFrames ailesi, music-to-video, manim-composer) AGPL-3.0 lisanslıdır: kişisel kullanımda serbest, ama değiştirip başkalarına dağıtırsan ya da hizmet olarak sunarsan kaynak kodunu paylaşman gerekir.
- `assistant-coach` aslen `claude-coach` adındadır; beceri adlarında "claude" kelimesi kullanılamadığı için yeniden adlandırıldı.
- youtube-stats, video-design, parody-short ve moviepy becerilerinin kullandığı araç dosyaları, kaynak deponun ana klasöründen becerinin kendi `tools/` klasörüne kopyalandı.
- hyperframes-animation içindeki iki büyük örnek video (36 MB) hiçbir yerde kullanılmadığı için çıkarıldı.
- Remotion ticari kullanımda belirli büyüklüğün üzerindeki şirketler için ücretli lisans ister.
