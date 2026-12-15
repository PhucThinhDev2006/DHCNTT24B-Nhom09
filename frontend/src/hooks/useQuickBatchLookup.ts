import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'

export function useQuickBatchLookup() {
  const navigate = useNavigate()
  const [batchCode, setBatchCode] = useState('')
  const [selectedCoop, setSelectedCoop] = useState('')
  const [email, setEmail] = useState('')
  const [feedback, setFeedback] = useState<string | null>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const raw = batchCode.trim()
    const normalized = raw.includes('.') ? raw : raw.toUpperCase()
    if (!normalized) {
      setFeedback('Vui lòng nhập mã lô hoặc token QR (VD: DT-XOAI-001) để tra cứu.')
      return
    }
    setFeedback(null)
    navigate(`/trace/${encodeURIComponent(normalized)}`)
  }

  return {
    batchCode,
    selectedCoop,
    email,
    feedback,
    setBatchCode,
    setSelectedCoop,
    setEmail,
    handleSubmit,
  }
}
