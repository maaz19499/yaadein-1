import type { PlanData, AddOn } from '@/components/molecules/PlanCard';

export interface PlanContent extends PlanData {
  id: string;
  price: number;
  storageGB: number;
  tag: string | null;
  qrActiveDays?: string;
  uploadWindow?: string;
  addOns?: AddOn[];
}

export const HOST_PLANS: PlanContent[] = [
  {
    id: 'basic',
    name: 'Basic',
    price: 599,
    priceUnit: '/event',
    photos: '10,000 (iPhone) / 5,000 (Pro)',
    videos: '0',
    retentionDays: '30 Days',
    qrActiveDays: '3 Days',
    uploadWindow: '30 Days',
    features: [
      'QR Code Sharing',
      'Guest Upload Portal',
      'Basic Gallery',
      'Standard Downloads',
      '50GB Storage'
    ],
    color: '#C4622D',
    storageGB: 50,
    tag: null,
    addOns: [
      {
        code: 'qr_2_days',
        description: '2 more days of QR link active',
        price: 50
      },
      {
        code: 'qr_5_days',
        description: '5 more days of QR link active',
        price: 100
      }
    ]
  },
  {
    id: 'premium',
    name: 'Pro',
    price: 999,
    priceUnit: '/event',
    photos: '20,000 (iPhone) / 10,000 (Pro)',
    videos: '0',
    retentionDays: '90 Days',
    qrActiveDays: '5 Days',
    uploadWindow: '90 Days',
    features: [
      'QR Code Sharing',
      'Guest Upload Portal',
      'Face Search',
      'High-Res Downloads',
      'Extended Retention',
      '100GB Storage'
    ],
    isRecommended: true,
    color: '#D4A853',
    storageGB: 100,
    tag: 'Most Popular',
    addOns: [
      {
        code: 'qr_2_days',
        description: '2 more days of QR link active',
        price: 50
      },
      {
        code: 'qr_5_days',
        description: '5 more days of QR link active',
        price: 100
      }
    ]
  },
];

export const PHOTOGRAPHER_PLANS: PlanContent[] = [
  {
    id: 'starter',
    name: 'Starter',
    price: 0,
    priceUnit: '/month',
    photos: '2,000',
    videos: '50',
    retentionDays: '30 Days',
    features: ['1 Active Event', 'Basic Portfolio Page', 'Self-Managed Uploads'],
    color: '#6B6567',
    storageGB: 20,
    tag: 'Free Trial',
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 2999,
    priceUnit: '/month',
    photos: 'Unlimited',
    videos: 'Unlimited',
    retentionDays: '365 Days',
    features: ['10 Active Events', 'Custom Subdomain', 'Face Search Integration', 'Client Delivery Portal'],
    isRecommended: true,
    color: '#C4622D',
    storageGB: 250,
    tag: 'Recommended',
  },
  {
    id: 'studio',
    name: 'Studio',
    price: 7999,
    priceUnit: '/month',
    photos: 'Unlimited',
    videos: 'Unlimited (4K)',
    retentionDays: 'Forever',
    features: ['Unlimited Events', 'Full White-labeling', 'Dedicated Subdomain', '1-click Client Delivery', 'Priority Support'],
    color: '#D4A853',
    storageGB: 1000,
    tag: 'Ultimate',
  },
];

// Point plansContent to HOST_PLANS for backward compatibility with Create Event Wizard
export const plansContent = HOST_PLANS;
