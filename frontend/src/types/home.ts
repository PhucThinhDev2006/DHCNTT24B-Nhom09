export type RegionFilter = 'All' | 'North' | 'Central' | 'South'

export interface ImageSlot {
  readonly key: string
  readonly label: string
  readonly ratioHint: string
  readonly src?: string
}

export interface NavLinkItem {
  readonly label: string
  readonly to: string
}

export interface TrustChip {
  readonly id: string
  readonly label: string
  readonly tone: 'neutral' | 'emerald'
}

export interface TechPillar {
  readonly id: string
  readonly title: string
  readonly description: string
  readonly iconName: 'shield' | 'lock' | 'qr'
}

export interface FeaturedBatchProduct {
  readonly id: string
  readonly name: string
  readonly cooperativeName: string
  readonly provinceName: string
  readonly region: Exclude<RegionFilter, 'All'>
  readonly regionLabel: string
  readonly batchCode: string
  readonly priceText: string
  readonly unitLabel: string
  readonly primaryBadge: string
  readonly safetyBadge: string
  readonly imageSlot: ImageSlot
}

export interface FooterColumn {
  readonly heading: string
  readonly links: readonly NavLinkItem[]
}
