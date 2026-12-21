import { useRef, useState } from 'react'
import { RefreshCcw } from 'lucide-react'
import walkthrough from '../docs/demo/storyops-demo.mp4'
import { Dialog } from './ui'

const chapters = [
  { seconds: 12, label: '눈 색 검수' },
  { seconds: 29, label: '창문 검수' },
  { seconds: 51, label: '판정 비교' },
]

export function DemoDialog({ onClose }: { onClose: () => void }) {
  const player = useRef<HTMLVideoElement>(null)
  const [failed, setFailed] = useState(false)

  function close() {
    player.current?.pause()
    onClose()
  }

  function jumpTo(seconds: number) {
    const video = player.current
    if (!video) return
    video.currentTime = seconds
    // A browser may require a second tap on its native play control.
    void video.play().catch(() => {})
  }

  return (
    <Dialog title="시연 영상" className="demo-dialog" onClose={close} dismissOnBackdrop>
      {failed ? (
        <div className="demo-error" role="alert">
          <p>영상을 불러오지 못했습니다.</p>
          <button className="btn" onClick={() => setFailed(false)}><RefreshCcw size={16} />다시 시도</button>
        </div>
      ) : (
        <>
          <video ref={player} controls playsInline autoPlay src={walkthrough}
            aria-label="한 문장, 두 가지 판정 · 한국어 내레이션과 자막" onError={() => setFailed(true)} />
          <div className="demo-chapters" role="group" aria-label="주요 장면으로 이동">
            {chapters.map(({ seconds, label }) => (
              <button key={seconds} onClick={() => jumpTo(seconds)}>
                <span>00:{seconds}</span>{label}
              </button>
            ))}
          </div>
        </>
      )}
    </Dialog>
  )
}
