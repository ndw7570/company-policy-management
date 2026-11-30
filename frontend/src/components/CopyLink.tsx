import { Link2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from './Button'
import { Icon } from './Icon'

type Props = { url: string; target: string }

// 복사는 화면 변화가 없어 결과를 낭독 영역으로 알린다(03 A12)
export function CopyLink({ url, target }: Props) {
  const [msg, setMsg] = useState('')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setMsg('복사했습니다')
    } catch {
      setMsg('복사하지 못했습니다. 주소를 직접 선택해 복사하세요')
    }
  }
  return (
    <>
      <Button onClick={copy} aria-label={`${target} 링크 복사`} icon={<Icon icon={Link2} />}>링크 복사</Button>
      <span role="status" className="sr-only">{msg}</span>
    </>
  )
}
