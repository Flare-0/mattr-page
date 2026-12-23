import { useEffect, useRef, useState } from 'react'
import './App.css'
import DitherBody from './components/ditherbody.jsx'
import { GlassButton, GlassProvider } from '@glass-hq/liquid-glass/react'
import MuxPlayer from '@mux/mux-player-react'

const PALETTE = ['#FABEFF', '#0b0b0f', '#2B75FF']

const PLAYBACK_IDS = [
  'ztLdGkBpL4w711Qa2bOXTsASAarQwy5kO102iKQXeIWM',
  'JjbhadJZjaItB02TKRP9v7Rz6S02ql87xrDvzcGYMoR2s',
  'C01M028ujZoFsoohIQ4I02T4PNHgXJ7M1p7ITpN00BntJes',
  'NpCr5F01GmrJOlox02b8jW00JAT4nb7BRSmnS401NgWB95M',
]

const TELEGRAM_URL = 'https://t.me/muaj_karim'
const DISCORD_HANDLE = '@muajkarim'
const X_URL = 'https://li.mattr.art/x'
const INSTAGRAM_URL = 'https://li.mattr.art/insta'
const EMAIL_URL = 'mailto:hello@mattr.art'

function App() {
  const [ctaHover, setCtaHover] = useState(false)
  const [discordCopied, setDiscordCopied] = useState(false)
  const copyTimer = useRef(0)
  const spotlightOn = () => setCtaHover(true)
  const spotlightOff = () => setCtaHover(false)

  useEffect(() => () => window.clearTimeout(copyTimer.current), [])

  const copyDiscord = async () => {
    try {
      await navigator.clipboard.writeText(DISCORD_HANDLE)
      setDiscordCopied(true)
      window.clearTimeout(copyTimer.current)
      copyTimer.current = window.setTimeout(() => setDiscordCopied(false), 1800)
    } catch {
      window.prompt('Copy Discord handle:', DISCORD_HANDLE)
    }
  }

  return (
    <GlassProvider material="regular" appearance="dark">
      <div>
        <DitherBody palette={PALETTE} speed={0.3} dimmed={ctaHover} />
        <div className="page-vignette" aria-hidden="true" />

        <div className="relative z-10 w-full flex justify-center items-center">
          <div className="flex flex-col md:m-16 m-8 gap-10 md:gap-5 max-w-82.5 md:p-4 p-2 justify-center items-center">
            <div id="about-sticky" className="flex flex-col gap-3 max-w-82.5 w-full">
              <img src="/mattr.svg" alt="Avatar" className="w-10 h-10 md:w-8 md:h-8" />
              <p className="text-3xl font-bold tracking-tight text-[var(--text-muted)]"><span className="text-[var(--text-primary)]">17</span> yo <span className="text-[var(--text-primary)]">solo Motion designer.</span> I <span className="text-[var(--text-primary)]">design and animate motion for startups</span> and brands</p>
              <p className="font-semibold tracking-tight text-[var(--text-muted)]">Launch your next product, I&apos;ll take care of the showreel</p>

              <GlassButton
                render={
                  <a
                    href={TELEGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Message @muaj_karim on Telegram"
                    title="Telegram: @muaj_karim"
                    onMouseEnter={spotlightOn}
                    onMouseLeave={spotlightOff}
                    onFocus={spotlightOn}
                    onBlur={spotlightOff}
                  />
                }
                className="cta-glass"
                radius="capsule"
                tint="rgba(43, 117, 255, 0.86)"
              >
                Let&apos;s talk <span className="cta-arrow" aria-hidden="true">→</span>
              </GlassButton>

              <div className="flex mt-2 flex-col gap-1.5 items-end">
                <div className="flex flex-row gap-1.5 justify-end items-center">
                  <GlassButton
                    render={
                      <a
                        href={TELEGRAM_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Telegram: @muaj_karim"
                        title="Telegram: @muaj_karim"
                      />
                    }
                    className="pill-glass pill-blue"
                    radius="capsule"
                    tint="rgba(43, 117, 255, 0.74)"
                  >
                    Telegram
                  </GlassButton>
                  <GlassButton
                    type="button"
                    onClick={copyDiscord}
                    aria-label={`Copy Discord handle ${DISCORD_HANDLE}`}
                    title={`Copy Discord handle ${DISCORD_HANDLE}`}
                    className="pill-glass pill-pink"
                    radius="capsule"
                    tint="rgba(250, 190, 255, 0.84)"
                  >
                    {discordCopied ? `Copied ${DISCORD_HANDLE}` : `Discord ${DISCORD_HANDLE}`}
                  </GlassButton>
                </div>
                <div className="flex flex-row gap-1.5 justify-end items-center">
                  <GlassButton
                    render={<a href={X_URL} target="_blank" rel="noopener noreferrer" />}
                    className="pill-glass pill-blue"
                    radius="capsule"
                    tint="rgba(43, 117, 255, 0.74)"
                  >
                    X
                  </GlassButton>
                  <GlassButton
                    render={<a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" />}
                    className="pill-glass pill-blue"
                    radius="capsule"
                    tint="rgba(43, 117, 255, 0.74)"
                  >
                    Instagram
                  </GlassButton>
                  <GlassButton
                    render={<a href={EMAIL_URL} />}
                    className="pill-glass pill-pink"
                    radius="capsule"
                    tint="rgba(250, 190, 255, 0.84)"
                  >
                    Email
                  </GlassButton>
                </div>
              </div>
            </div>

            <div id="works" className="flex flex-col gap-5 md:w-[750px] w-screen px-6 justify-center items-center">
              {PLAYBACK_IDS.map((id) => (
                <MuxPlayer
                  key={id}
                  playbackId={id}
                  className="w-full aspect-video rounded-2xl overflow-hidden"
                  autoPlay="muted"
                  primaryColor="#ffffff"
                  accentColor="#ffffff"
                  streamType="on-demand"
                  loop
                  nocontrols
                  thumbnailTime={0}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </GlassProvider>
  )
}

export default App
