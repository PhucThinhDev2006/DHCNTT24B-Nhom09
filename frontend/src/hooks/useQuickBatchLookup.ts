import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'

export function useQuickBatchLookup() {
  const navigate = useNavigate()
  const [batchCode, setBatchCode] = useState('')
  const [feedback, setFeedback] = useState<string | null>(null)

  const navigateToBatch = (rawInput: string) => {
    const raw = rawInput.trim()
    const normalized = raw.includes('.') ? raw : raw.toUpperCase()
    if (!normalized) {
      setFeedback('Vui lòng nhập mã lô hoặc token QR (VD: DT-XOAI-001) để tra cứu.')
      return
    }
    setFeedback(null)
    navigate(`/trace/${encodeURIComponent(normalized)}`)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    navigateToBatch(batchCode)
  }

  const handleSelectSample = (sampleCode: string) => {
    setBatchCode(sampleCode)
    setFeedback(null)
    navigate(`/trace/${encodeURIComponent(sampleCode)}`)
  }

  return {
    batchCode,
    feedback,
    setBatchCode,
    handleSubmit,
    handleSelectSample,
  }
}
