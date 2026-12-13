import { useMemo, useState } from 'react'
import type { FeaturedBatchProduct, RegionFilter } from '../types/home'

export function useRegionalFilter(products: readonly FeaturedBatchProduct[]) {
  const [selectedRegion, setSelectedRegion] = useState<RegionFilter>('All')
  const [activeIndex, setActiveIndex] = useState(0)

  const filteredProducts = useMemo(() => {
    if (selectedRegion === 'All') {
      return products
    }
    return products.filter((item) => item.region === selectedRegion)
  }, [products, selectedRegion])

  const orderedProducts = useMemo(() => {
    if (filteredProducts.length <= 1 || activeIndex === 0) {
      return filteredProducts
    }
    const offset = activeIndex % filteredProducts.length
    return [...filteredProducts.slice(offset), ...filteredProducts.slice(0, offset)]
  }, [filteredProducts, activeIndex])

  const handleSelectRegion = (region: RegionFilter) => {
    setSelectedRegion(region)
    setActiveIndex(0)
  }

  const handlePrev = () => {
    if (filteredProducts.length <= 1) return
    setActiveIndex((prev) => (prev - 1 + filteredProducts.length) % filteredProducts.length)
  }

  const handleNext = () => {
    if (filteredProducts.length <= 1) return
    setActiveIndex((prev) => (prev + 1) % filteredProducts.length)
  }

  return {
    selectedRegion,
    orderedProducts,
    handleSelectRegion,
    handlePrev,
    handleNext,
  }
}
