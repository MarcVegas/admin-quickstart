import type { ColumnDef } from '@tanstack/vue-table'
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'
import type { Log, Student, Faculty, Terminal } from '@prisma/client'
interface LogWithRelations extends Log {
  student?: StudentWithDepartment
  faculty?: FacultyWithDepartment
  terminal?: Terminal
}


export const attendanceColumns: ColumnDef<LogWithRelations>[] = [
  {
    accessorKey: 'type',
    header: 'Type',
    cell: ({ row }) => {
      const type = row.getValue('type') as string
      const variant = type === 'ERROR' ? 'destructive' : 'secondary'
      return h(Badge, { variant }, () => type)
    },
  },
  {
    accessorKey: 'description',
    header: 'Description',
  },
  {
    accessorKey: 'createdAt',
    header: 'Date',
    cell: ({ row }) => {
      const date = row.getValue('createdAt') as Date
      return format(new Date(date), 'MMM dd, yyyy hh:mm a')
    },
    filterFn: (row, id, value) => {
      const rowDate = new Date(row.getValue(id) as Date)
      rowDate.setHours(0, 0, 0, 0) // Normalize to start of day

      const { start, end } = value as { start?: Date; end?: Date }

      if (!start) return true

      if (end) {
        // Range filter
        return rowDate >= start && rowDate <= end
      } else {
        // Single date filter
        const filterDate = new Date(start)
        filterDate.setHours(0, 0, 0, 0)
        return rowDate.getTime() === filterDate.getTime()
      }
    },
  },
  {
    id: 'id',
    header: 'ID',
    cell: ({ row }) => {
      const student = row.original.student
      const faculty = row.original.faculty
      if (student) return student.studentId
      if (faculty) return faculty.id
      return '-'
    },
  },
  {
    id: 'name',
    header: 'Name',
    cell: ({ row }) => {
      const student = row.original.student
      const faculty = row.original.faculty
      if (student) return `${student.firstName} ${student.lastName}`
      if (faculty) return `${faculty.firstName} ${faculty.lastName}`
      return '-'
    },
  },
  {
    id: 'userType',
    accessorKey: 'userType',
    header: 'User Type',
    accessorFn: (row) => {
      const student = row.student
      const faculty = row.faculty
      if (student) return 'STUDENT'
      if (faculty) return 'FACULTY'
      return null
    },
    cell: ({ row }) => {
      const student = row.original.student
      const faculty = row.original.faculty
      if (student) return 'STUDENT'
      if (faculty) return 'FACULTY'
      return '-'
    },
    filterFn: (row, id, value) => {
      const student = row.original.student
      const faculty = row.original.faculty
      const userType = student ? 'STUDENT' : faculty ? 'FACULTY' : null
      return value.includes(userType)
    },
  },
  {
    id: 'department',
    accessorKey: 'department',
    header: 'Department',
    accessorFn: (row) => {
      const student = row.student
      const faculty = row.faculty
      if (student) return student.department?.name || null
      if (faculty) return faculty.department?.name || null
      return null
    },
    cell: ({ row }) => {
      const student = row.original.student
      const faculty = row.original.faculty
      if (student) return student.department ? student.department.name : 'No department'
      if (faculty) return faculty.department ? faculty.department.name : 'No department'
      return '-'
    },
    filterFn: (row, id, value) => {
      const student = row.original.student
      const faculty = row.original.faculty
      const department = student ? student.department?.name : faculty ? faculty.department?.name : null
      return value.includes(department)
    },
  },
  {
    id:'gradeLevel',
    accessorKey: 'gradeLevel',
    header: 'Grade Level',
    accessorFn: (row) => {
      const student = row.student
      return student ? student.gradeLevel : null
    },
    cell: ({ row }) => {
      const student = row.original.student
      const faculty = row.original.faculty
      if (student) return student.gradeLevel
      if (faculty) return `N/A`
      return '-'
    },
    filterFn: (row, id, value) => {
      const student = row.original.student
      const gradeLevel = student ? student.gradeLevel : null
      return value == gradeLevel
    }
  },
  {
    id: 'section',
    accessorKey: 'section',
    header: 'Section',
    accessorFn: (row) => {
      const student = row.student
      return student ? student.section : null
    },
    cell: ({ row }) => {
      const student = row.original.student
      const faculty = row.original.faculty
      if (student) return student.section
      if (faculty) return `N/A`
      return '-'
    },
    filterFn: (row, id, value) => {
      const student = row.original.student
      const section = student ? student.section : null
      return value.includes(section)
    }
  },
  // {
  //   id: 'terminal',
  //   header: 'Terminal',
  //   cell: ({ row }) => {
  //     const terminal = row.original.terminal
  //     return terminal?.name || '-'
  //   },
  // },
] 