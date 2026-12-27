export function Label({ text }: { text: string }) {
  const t = text.normalize('NFC'),
    clean = t.replace(/^\s*\[MẪU 283\]\s*/i, '')
  return (
    <>
      {t !== clean && <span className="sample32">Mẫu</span>}
      {clean}
    </>
  )
}
