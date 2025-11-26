<script setup lang="ts">
import type { Column } from '@tanstack/vue-table'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { RangeCalendar } from '@/components/ui/range-calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { computed, ref } from 'vue'
import { CalendarIcon, X } from 'lucide-vue-next'
import { DateFormatter, type DateValue, getLocalTimeZone } from '@internationalized/date'
import type { DateRange } from 'reka-ui'
import { format } from 'date-fns'

// Generic type for any data model
type DataModel = Record<string, any>

interface DataTableDateFilterProps<TData extends DataModel> {
  column?: Column<TData, any>
  title?: string
  mode?: 'single' | 'range' // Specify if single date or range picker
}

const props = withDefaults(defineProps<DataTableDateFilterProps<any>>(), {
  mode: 'single',
  title: 'Date'
})

const df = new DateFormatter('en-US', {
  dateStyle: 'medium',
})

// For single date picker
const selectedDate = ref<DateValue>()

// For range date picker
const selectedRange = ref<DateRange>()

const open = ref(false)

// Get current filter value from column
const filterValue = computed(() => props.column?.getFilterValue() as { start?: Date; end?: Date } | undefined)

// Display text for the button
const displayText = computed(() => {
  if (!filterValue.value) return null

  if (props.mode === 'range') {
    const { start, end } = filterValue.value
    if (start && end) {
      return `${format(start, 'MMM dd, yyyy')} - ${format(end, 'MMM dd, yyyy')}`
    }
    if (start) {
      return format(start, 'MMM dd, yyyy')
    }
  } else {
    const { start } = filterValue.value
    if (start) {
      return format(start, 'MMM dd, yyyy')
    }
  }

  return null
})

// Convert DateValue to JS Date (start of day in local timezone)
const dateValueToDate = (dateValue: DateValue): Date => {
  const date = new Date(dateValue.year, dateValue.month - 1, dateValue.day)
  date.setHours(0, 0, 0, 0)
  return date
}

// Handle single date selection
const handleDateSelect = (date: DateValue | undefined) => {
  selectedDate.value = date

  if (date) {
    const jsDate = dateValueToDate(date)
    props.column?.setFilterValue({ start: jsDate })
  } else {
    props.column?.setFilterValue(undefined)
  }

  open.value = false
}

// Handle range date selection
const handleRangeSelect = (range: DateRange | undefined) => {
  selectedRange.value = range

  if (range?.start && range?.end) {
    const startDate = dateValueToDate(range.start)
    const endDate = dateValueToDate(range.end)
    endDate.setHours(23, 59, 59, 999) // Include the entire end day

    props.column?.setFilterValue({ start: startDate, end: endDate })
    open.value = false
  } else if (range?.start) {
    // Only start date selected, don't close yet
    const startDate = dateValueToDate(range.start)
    props.column?.setFilterValue({ start: startDate })
  } else {
    props.column?.setFilterValue(undefined)
  }
}

// Clear filter
const clearFilter = () => {
  selectedDate.value = undefined
  selectedRange.value = undefined
  props.column?.setFilterValue(undefined)
  open.value = false
}
</script>

<template>
  <Popover v-model:open="open">
    <PopoverTrigger as-child>
      <Button variant="outline" size="sm" class="h-8 border-dashed">
        <CalendarIcon class="mr-2 h-4 w-4" />
        {{ title }}
        <template v-if="filterValue">
          <Badge
            variant="secondary"
            class="ml-2 rounded-sm px-1 font-normal"
          >
            {{ displayText }}
          </Badge>
        </template>
      </Button>
    </PopoverTrigger>
    <PopoverContent class="w-auto p-0" align="start">
      <div class="p-3">
        <!-- Single Date Picker -->
        <Calendar
          v-if="mode === 'single'"
          v-model="selectedDate"
          @update:model-value="handleDateSelect"
        />

        <!-- Range Date Picker -->
        <RangeCalendar
          v-else
          v-model="selectedRange"
          @update:model-value="handleRangeSelect"
          :number-of-months="2"
        />

        <!-- Clear button -->
        <div v-if="filterValue" class="mt-3 pt-3 border-t">
          <Button
            variant="ghost"
            size="sm"
            class="w-full justify-center"
            @click="clearFilter"
          >
            Clear filter
            <X class="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </PopoverContent>
  </Popover>
</template>
