import React from 'react'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react'

interface PaginationProps {
  currentPage: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
  onPageChange: (page: number) => void
}

const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, hasNext, hasPrev, onPageChange }) => {
  const getPageNumbers = () => {
    const pages: (number | string)[] = []
    const showEllipsis = totalPages > 7

    if (!showEllipsis) {
      // Show all pages if total pages <= 7
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      // Complex pagination logic for many pages
      if (currentPage <= 4) {
        // Show first 5 pages + ellipsis + last page
        pages.push(1, 2, 3, 4, 5)
        if (totalPages > 6) {
          pages.push('...', totalPages)
        }
      } else if (currentPage >= totalPages - 3) {
        // Show first page + ellipsis + last 5 pages
        pages.push(1)
        if (totalPages > 6) {
          pages.push('...')
        }
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pages.push(i)
        }
      } else {
        // Show first page + ellipsis + current-1, current, current+1 + ellipsis + last page
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages)
      }
    }

    return pages
  }

  if (totalPages <= 1) return null

  return (
    <div className='flex items-center justify-center space-x-2'>
      {/* Previous button */}
      <Button
        variant='outline'
        size='sm'
        onClick={() => onPageChange(currentPage - 1)}
        disabled={!hasPrev}
        className='flex items-center'
      >
        <ChevronLeft className='h-4 w-4 mr-1' />
        Previous
      </Button>

      {/* Page numbers */}
      <div className='flex items-center space-x-1'>
        {getPageNumbers().map((page, index) => {
          if (page === '...') {
            return (
              <div key={`ellipsis-${index}`} className='px-2'>
                <MoreHorizontal className='h-4 w-4 text-gray-400' />
              </div>
            )
          }

          const pageNum = page as number
          const isActive = pageNum === currentPage

          return (
            <Button
              key={pageNum}
              variant={isActive ? 'default' : 'outline'}
              size='sm'
              onClick={() => onPageChange(pageNum)}
              className={`w-10 h-8 p-0 ${isActive ? 'bg-blue-600 text-white hover:bg-blue-700' : 'hover:bg-gray-100'}`}
            >
              {pageNum}
            </Button>
          )
        })}
      </div>

      {/* Next button */}
      <Button
        variant='outline'
        size='sm'
        onClick={() => onPageChange(currentPage + 1)}
        disabled={!hasNext}
        className='flex items-center'
      >
        Next
        <ChevronRight className='h-4 w-4 ml-1' />
      </Button>
    </div>
  )
}

export default Pagination
