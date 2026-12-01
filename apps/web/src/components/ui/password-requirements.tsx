import * as React from 'react'
import { useTranslation } from 'react-i18next'
import { Check, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getPasswordRequirements } from '@/lib/validation'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

interface PasswordRequirementsPopoverProps {
  password: string
  children: React.ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
  align?: 'start' | 'center' | 'end'
  side?: 'top' | 'right' | 'bottom' | 'left'
}

export function PasswordRequirementsPopover({
  password,
  children,
  open,
  onOpenChange,
  align = 'end',
  side = 'right',
}: PasswordRequirementsPopoverProps) {
  const { t } = useTranslation()
  const requirements = getPasswordRequirements(password)

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent
        side={side}
        align={align}
        sideOffset={8}
        className="w-80 border-gray-800 bg-[#12121a] p-4 text-white"
      >
        <div className="space-y-3">
          <p className="text-sm font-medium text-white">{t('passwordRequirements.title')}</p>
          <ul className="space-y-2">
            {requirements.map((req) => (
              <li
                key={req.key}
                className={cn(
                  'flex items-center gap-2 text-sm',
                  req.met ? 'text-green-500' : 'text-gray-400'
                )}
              >
                {req.met ? (
                  <Check className="h-4 w-4 shrink-0" />
                ) : (
                  <X className="h-4 w-4 shrink-0" />
                )}
                <span>{t(`passwordRequirements.${req.key}`)}</span>
              </li>
            ))}
          </ul>
        </div>
      </PopoverContent>
    </Popover>
  )
}
