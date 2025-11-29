import { ArrowRight, CheckCircle, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Link } from '@tanstack/react-router'

export default function FinalCTASection() {
  return (
    <section className='py-20 bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 relative overflow-hidden'>
      {/* Background Pattern */}
      <div className='absolute inset-0 opacity-10'>
        <div className='absolute top-0 left-0 w-72 h-72 bg-white rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2'></div>
        <div className='absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl translate-x-1/2 translate-y-1/2'></div>
      </div>

      <div className='container mx-auto px-4 sm:px-6 lg:px-8 relative z-10'>
        <div className='max-w-4xl mx-auto text-center'>
          {/* Badge */}
          <Badge className='mb-6 bg-white/20 text-white border-white/20 hover:bg-white/30'>
            <Zap className='w-4 h-4 mr-2' />
            Limited Time Offer
          </Badge>

          {/* Main Heading */}
          <h2 className='text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6'>
            Ready to Transform Your
            <br />
            <span className='bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent'>
              Financial Life?
            </span>
          </h2>

          {/* Subheading */}
          <p className='text-xl sm:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto'>
            Join over 10,000 users who have already saved millions of dollars and taken control of their finances with
            SpendLens.
          </p>

          {/* Benefits List */}
          <div className='grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12 max-w-3xl mx-auto'>
            <div className='flex items-center space-x-3 text-white'>
              <CheckCircle className='w-6 h-6 text-green-300 flex-shrink-0' />
              <span className='text-left sm:text-center'>Free 30-day trial</span>
            </div>
            <div className='flex items-center space-x-3 text-white'>
              <CheckCircle className='w-6 h-6 text-green-300 flex-shrink-0' />
              <span className='text-left sm:text-center'>No setup fees</span>
            </div>
            <div className='flex items-center space-x-3 text-white'>
              <CheckCircle className='w-6 h-6 text-green-300 flex-shrink-0' />
              <span className='text-left sm:text-center'>Cancel anytime</span>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className='flex flex-col sm:flex-row gap-4 justify-center mb-12'>
            <Button
              size='lg'
              className='bg-white text-blue-600 hover:bg-blue-50 hover:text-blue-700 h-14 px-8 text-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-xl'
            >
              <Link to='/signup'>Get Started</Link>
              <ArrowRight className='ml-2 w-5 h-5' />
            </Button>
            <Button
              size='lg'
              variant='outline'
              className='border-white/30 text-white hover:bg-white/10 hover:border-white/50 h-14 px-8 text-lg font-semibold transition-all duration-300'
            >
              Watch Demo
            </Button>
          </div>

          {/* Social Proof */}
          <div className='grid grid-cols-2 sm:grid-cols-4 gap-8 text-center'>
            <div>
              <div className='text-2xl sm:text-3xl font-bold text-white mb-2'>10,000+</div>
              <div className='text-blue-200 text-sm'>Happy Users</div>
            </div>
            <div>
              <div className='text-2xl sm:text-3xl font-bold text-white mb-2'>$2M+</div>
              <div className='text-blue-200 text-sm'>Money Saved</div>
            </div>
            <div>
              <div className='text-2xl sm:text-3xl font-bold text-white mb-2'>4.9★</div>
              <div className='text-blue-200 text-sm'>App Rating</div>
            </div>
            <div>
              <div className='text-2xl sm:text-3xl font-bold text-white mb-2'>98%</div>
              <div className='text-blue-200 text-sm'>Satisfaction</div>
            </div>
          </div>

          {/* Trust Signals */}
          <div className='mt-16 pt-8 border-t border-white/20'>
            <p className='text-blue-200 mb-4'>Trusted by users at top companies worldwide</p>
            <div className='flex flex-wrap justify-center items-center space-x-8 text-white/40'>
              <span className='text-lg font-semibold'>Google</span>
              <span className='text-lg font-semibold'>Microsoft</span>
              <span className='text-lg font-semibold'>Spotify</span>
              <span className='text-lg font-semibold'>Netflix</span>
              <span className='text-lg font-semibold'>Airbnb</span>
            </div>
          </div>

          {/* Urgency/Scarcity */}
          <div className='mt-8 p-4 bg-white/10 rounded-lg border border-white/20 max-w-md mx-auto'>
            <p className='text-white text-sm'>
              🔥 <strong>Special Launch Offer:</strong> Get 50% off your first year when you sign up today!
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
