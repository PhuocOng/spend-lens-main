import { ArrowRight, Play, TrendingUp, DollarSign, PieChart, Target } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export default function HeroSection() {
  return (
    <section className='relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-purple-50'>
      {/* Background decoration */}
      <div className='absolute inset-0 bg-gradient-to-br from-blue-50/50 via-transparent to-purple-50/50' />

      <div className='relative container mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 lg:pt-32 lg:pb-24'>
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center'>
          {/* Left Column - Content */}
          <div className='text-center lg:text-left'>
            {/* Badge */}
            <Badge className='mb-6 bg-blue-100 text-blue-700 hover:bg-blue-200'>
              🎉 Now in Beta - Join 10,000+ early users
            </Badge>

            {/* Headline */}
            <h1 className='text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6'>
              Take Control of Your{' '}
              <span className='bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent'>
                Financial Future
              </span>
            </h1>

            {/* Subheadline */}
            <p className='text-xl text-gray-600 mb-8 max-w-2xl mx-auto lg:mx-0'>
              Smart expense tracking, intelligent budgeting, and actionable insights. Transform how you manage money
              with our AI-powered financial companion.
            </p>

            {/* Feature highlights */}
            <div className='flex flex-wrap justify-center lg:justify-start gap-6 mb-8'>
              <div className='flex items-center space-x-2 text-gray-700'>
                <TrendingUp className='h-5 w-5 text-green-600' />
                <span className='font-medium'>Smart Analytics</span>
              </div>
              <div className='flex items-center space-x-2 text-gray-700'>
                <DollarSign className='h-5 w-5 text-blue-600' />
                <span className='font-medium'>Auto Categorization</span>
              </div>
              <div className='flex items-center space-x-2 text-gray-700'>
                <Target className='h-5 w-5 text-purple-600' />
                <span className='font-medium'>Goal Tracking</span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className='flex flex-col sm:flex-row gap-4 justify-center lg:justify-start'>
              <Button
                size='lg'
                className='bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3'
              >
                Start Free Trial
                <ArrowRight className='ml-2 h-5 w-5' />
              </Button>

              <Button size='lg' variant='outline' className='border-gray-300 hover:bg-gray-50 px-8 py-3'>
                <Play className='mr-2 h-5 w-5' />
                Watch Demo
              </Button>
            </div>

            {/* Trust indicators */}
            <div className='mt-12 flex flex-col sm:flex-row items-center justify-center lg:justify-start space-y-4 sm:space-y-0 sm:space-x-8 text-sm text-gray-500'>
              <div className='flex items-center space-x-2'>
                <span>✅ Free 14-day trial</span>
              </div>
              <div className='flex items-center space-x-2'>
                <span>✅ No credit card required</span>
              </div>
              <div className='flex items-center space-x-2'>
                <span>✅ Cancel anytime</span>
              </div>
            </div>
          </div>

          {/* Right Column - Visual/Dashboard Preview */}
          <div className='relative'>
            {/* Dashboard mockup */}
            <div className='relative mx-auto max-w-md lg:max-w-none'>
              {/* Main dashboard card */}
              <div className='bg-white rounded-2xl shadow-2xl p-6 transform rotate-2 hover:rotate-0 transition-transform duration-300'>
                <div className='flex items-center justify-between mb-4'>
                  <h3 className='text-lg font-semibold text-gray-800'>Monthly Overview</h3>
                  <Badge variant='secondary'>September 2025</Badge>
                </div>

                {/* Balance display */}
                <div className='bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-4 mb-4'>
                  <p className='text-white/80 text-sm'>Available Balance</p>
                  <p className='text-white text-2xl font-bold'>$4,235.50</p>
                </div>

                {/* Quick stats */}
                <div className='grid grid-cols-2 gap-3 mb-4'>
                  <div className='bg-green-50 rounded-lg p-3'>
                    <p className='text-green-600 text-sm font-medium'>Income</p>
                    <p className='text-green-700 text-lg font-bold'>+$3,200</p>
                  </div>
                  <div className='bg-red-50 rounded-lg p-3'>
                    <p className='text-red-600 text-sm font-medium'>Expenses</p>
                    <p className='text-red-700 text-lg font-bold'>-$1,850</p>
                  </div>
                </div>

                {/* Recent transactions */}
                <div className='space-y-3'>
                  <div className='flex items-center justify-between py-2'>
                    <div className='flex items-center space-x-3'>
                      <div className='w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center'>
                        <DollarSign className='h-4 w-4 text-blue-600' />
                      </div>
                      <div>
                        <p className='font-medium text-sm'>Salary</p>
                        <p className='text-gray-500 text-xs'>Sep 15</p>
                      </div>
                    </div>
                    <span className='text-green-600 font-medium text-sm'>+$3,200</span>
                  </div>

                  <div className='flex items-center justify-between py-2'>
                    <div className='flex items-center space-x-3'>
                      <div className='w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center'>
                        <PieChart className='h-4 w-4 text-purple-600' />
                      </div>
                      <div>
                        <p className='font-medium text-sm'>Groceries</p>
                        <p className='text-gray-500 text-xs'>Sep 14</p>
                      </div>
                    </div>
                    <span className='text-red-600 font-medium text-sm'>-$125.50</span>
                  </div>
                </div>
              </div>

              {/* Floating elements */}
              <div className='absolute -top-4 -right-4 bg-green-500 text-white rounded-full p-3 shadow-lg animate-bounce'>
                <TrendingUp className='h-5 w-5' />
              </div>

              <div className='absolute -bottom-4 -left-4 bg-purple-500 text-white rounded-full p-3 shadow-lg animate-pulse'>
                <Target className='h-5 w-5' />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom wave */}
      <div className='absolute bottom-0 left-0 w-full overflow-hidden leading-none'>
        <svg className='relative block w-full h-16' viewBox='0 0 1200 120' preserveAspectRatio='none'>
          <path
            d='M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z'
            fill='white'
          ></path>
        </svg>
      </div>
    </section>
  )
}
