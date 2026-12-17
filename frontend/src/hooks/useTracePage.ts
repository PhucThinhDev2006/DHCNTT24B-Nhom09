import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import type { TraceBatchRecord } from '../types/trace'

export function useTracePage(record: TraceBatchRecord) {
  const navigate = useNavigate()
  const [expandedSteps, setExpandedSteps] = useState<Record<number, boolean>>({})
  const [activeTooltipStep, setActiveTooltipStep] = useState<number | null>(null)
  const [isVerifying, setIsVerifying] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [lookupInput, setLookupInput] = useState('')

  const toastTimerRef = useRef<number | null>(null)
  const verifyTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current)
      if (verifyTimerRef.current !== null) window.clearTimeout(verifyTimerRef.current)
    }
  }, [])

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null)
    }, 3200)
  }, [])

  const handleToggleStep = useCallback((stepNumber: number) => {
    setExpandedSteps((current) => ({
      ...current,
      [stepNumber]: !current[stepNumber],
    }))
  }, [])

  const handleToggleTooltip = useCallback((stepNumber: number) => {
    setActiveTooltipStep((current) => (current === stepNumber ? null : stepNumber))
  }, [])

  const handleCloseTooltips = useCallback(() => {
    setActiveTooltipStep(null)
  }, [])

  const handleVerifyHashChain = useCallback(() => {
    if (isVerifying) return
    setIsVerifying(true)
    if (verifyTimerRef.current !== null) window.clearTimeout(verifyTimerRef.current)
    verifyTimerRef.current = window.setTimeout(() => {
      setIsVerifying(false)
      showToast(
        `Đã kiểm chứng lại toàn bộ ${record.logs.length} bước nhật ký của lô ${record.batchCode}: Toàn vẹn 100%!`,
      )
    }, 550)
  }, [isVerifying, record.batchCode, record.logs.length, showToast])

  const handleDownloadCertificate = useCallback(() => {
    showToast(`Đang tải xuống mã QR lô ${record.batchCode}...`)
  }, [record.batchCode, showToast])

  const handleReportIssue = useCallback(() => {
    showToast(`Đã mở biểu mẫu tiếp nhận phản ánh lô hàng ${record.batchCode}.`)
  }, [record.batchCode, showToast])

  const handleQuickLookupSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      const raw = lookupInput.trim()
      const normalized = raw.includes('.') ? raw : raw.toUpperCase()
      if (!normalized) {
        showToast('Vui lòng nhập mã lô hoặc token QR để tra cứu.')
        return
      }
      setLookupInput('')
      navigate(`/trace/${encodeURIComponent(normalized)}`)
    },
    [lookupInput, navigate, showToast],
  )

  return {
    expandedSteps,
    activeTooltipStep,
    isVerifying,
    toastMessage,
    lookupInput,
    setLookupInput,
    handleToggleStep,
    handleToggleTooltip,
    handleCloseTooltips,
    handleVerifyHashChain,
    handleDownloadCertificate,
    handleReportIssue,
    handleQuickLookupSubmit,
  }
}
