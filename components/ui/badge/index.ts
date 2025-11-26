import { cva, type VariantProps } from 'class-variance-authority'

export { default as Badge } from './Badge.vue'

export const badgeVariants = cva(
  'inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80',
        secondary:
          'border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80',
        destructive:
          'border-transparent bg-destructive text-destructive-foreground shadow hover:bg-destructive/80',
        outline: 'text-foreground',
        warning: 'bg-yellow-500 border-yellow-200 shadow hover:bg-yellow-400',
        // Asset Library file type variants
        pdf: 'border-red-200 bg-red-100 text-red-700 hover:bg-red-200',
        image: 'border-blue-200 bg-blue-100 text-blue-700 hover:bg-blue-200',
        video: 'border-amber-200 bg-amber-100 text-amber-700 hover:bg-amber-200',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export type BadgeVariants = VariantProps<typeof badgeVariants>
