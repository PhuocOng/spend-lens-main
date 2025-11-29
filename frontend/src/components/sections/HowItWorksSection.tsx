import { CheckCircle, ArrowRight, Users, Clock, Smartphone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Link } from '@tanstack/react-router'

export default function HowItWorksSection() {
  const steps = [
    {
      step: '01',
      title: 'Connect Your Accounts',
      description: 'Securely link your bank accounts and credit cards with 256-bit encryption.',
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      step: '02',
      title: 'Track Automatically',
      description: 'Our AI categorizes transactions and tracks your spending patterns in real-time.',
      icon: Clock,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      step: '03',
      title: 'Get Insights',
      description: 'Receive personalized recommendations and actionable insights to optimize your finances.',
      icon: Smartphone,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
  ]

  return (
    <section id='how-it-works' className='py-20 bg-gray-50'>
      <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
        {/* Section Header */}
        <div className='text-center mb-16'>
          <Badge className='mb-4 bg-purple-100 text-purple-700'>How It Works</Badge>
          <h2 className='text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6'>
            Get Started in{' '}
            <span className='bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent'>
              3 Simple Steps
            </span>
          </h2>
          <p className='text-xl text-gray-600 max-w-3xl mx-auto'>
            Start your financial journey in minutes. No complex setup, no learning curve.
          </p>
        </div>

        {/* Steps */}
        <div className='grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12'>
          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <div key={index} className='relative'>
                {/* Connection line */}
                {/* {index < steps.length - 1 && (
                  <div className='hidden lg:block absolute top-16 left-full w-full h-0.5 bg-gradient-to-r from-gray-300 to-transparent transform translate-x-6 z-0' />
                )} */}

                <div className='relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 group h-full flex flex-col'>
                  {/* Step number */}
                  <div className='absolute -top-4 -left-4 w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg'>
                    {step.step}
                  </div>

                  {/* Icon */}
                  <div
                    className={`w-16 h-16 ${step.bgColor} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}
                  >
                    <Icon className={`w-8 h-8 ${step.color}`} />
                  </div>

                  {/* Content */}
                  <h3 className='text-xl font-semibold text-gray-900 mb-4 group-hover:text-blue-600 transition-colors'>
                    {step.title}
                  </h3>
                  <p className='text-gray-600 leading-relaxed mb-6 flex-grow'>{step.description}</p>

                  {/* Features list */}
                  <ul className='space-y-2 mt-auto'>
                    {index === 0 && (
                      <>
                        <li className='flex items-center text-sm text-gray-500'>
                          <CheckCircle className='w-4 h-4 text-green-500 mr-2' />
                          Bank-level security
                        </li>
                        <li className='flex items-center text-sm text-gray-500'>
                          <CheckCircle className='w-4 h-4 text-green-500 mr-2' />
                          2000+ supported banks
                        </li>
                      </>
                    )}
                    {index === 1 && (
                      <>
                        <li className='flex items-center text-sm text-gray-500'>
                          <CheckCircle className='w-4 h-4 text-green-500 mr-2' />
                          Real-time updates
                        </li>
                        <li className='flex items-center text-sm text-gray-500'>
                          <CheckCircle className='w-4 h-4 text-green-500 mr-2' />
                          Smart categorization
                        </li>
                      </>
                    )}
                    {index === 2 && (
                      <>
                        <li className='flex items-center text-sm text-gray-500'>
                          <CheckCircle className='w-4 h-4 text-green-500 mr-2' />
                          Personalized tips
                        </li>
                        <li className='flex items-center text-sm text-gray-500'>
                          <CheckCircle className='w-4 h-4 text-green-500 mr-2' />
                          Goal recommendations
                        </li>
                      </>
                    )}
                  </ul>
                </div>
              </div>
            )
          })}
        </div>

        {/* CTA */}
        <div className='text-center mt-16'>
          <Button
            size='lg'
            className='bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3'
          >
            <Link to='/signup'>Get Started</Link>
            <ArrowRight className='ml-2 h-5 w-5' />
          </Button>
        </div>
      </div>
    </section>
  )
}
