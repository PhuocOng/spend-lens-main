import { Star, Quote } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

export default function TestimonialsSection() {
  const testimonials = [
    {
      name: 'Sarah Chen',
      role: 'Software Engineer',
      company: 'Google',
      avatar: 'SC',
      rating: 5,
      content:
        'SpendLens transformed how I manage my finances. The AI insights helped me save $3,000 in just 6 months. The app is intuitive and the budgeting features are game-changing.',
      savings: '$3,000 saved',
    },
    {
      name: 'Marcus Johnson',
      role: 'Marketing Director',
      company: 'Spotify',
      avatar: 'MJ',
      rating: 5,
      content:
        'Finally, a financial app that actually works! The automatic categorization is spot-on, and I love the goal tracking feature. My financial stress has decreased significantly.',
      savings: '85% less stress',
    },
    {
      name: 'Emily Rodriguez',
      role: 'Freelance Designer',
      company: 'Self-employed',
      avatar: 'ER',
      rating: 5,
      content:
        'As a freelancer, tracking income and expenses was a nightmare. SpendLens made it effortless. The visual reports help me understand my business finances better.',
      savings: '10 hours/month',
    },
    {
      name: 'David Kim',
      role: 'Product Manager',
      company: 'Microsoft',
      avatar: 'DK',
      rating: 5,
      content:
        "The best financial app I've used. Smart notifications prevent overspending, and the multi-account sync gives me a complete picture of my finances. Highly recommended!",
      savings: '$2,500 saved',
    },
    {
      name: 'Lisa Thompson',
      role: 'Teacher',
      company: 'NYC Public Schools',
      avatar: 'LT',
      rating: 5,
      content:
        'SpendLens helped me pay off my student loans faster. The debt tracking and goal setting features kept me motivated. Customer support is also fantastic!',
      savings: 'Debt-free',
    },
    {
      name: 'Alex Morgan',
      role: 'Startup Founder',
      company: 'TechCorp',
      avatar: 'AM',
      rating: 5,
      content:
        'Managing both personal and business finances was complex until I found SpendLens. The categorization and reporting features are perfect for entrepreneurs.',
      savings: 'Better decisions',
    },
  ]

  return (
    <section className='py-20 bg-white'>
      <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
        {/* Section Header */}
        <div className='text-center mb-16'>
          <Badge className='mb-4 bg-green-100 text-green-700'>Testimonials</Badge>
          <h2 className='text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6'>
            Loved by{' '}
            <span className='bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent'>
              10,000+ Users
            </span>
          </h2>
          <p className='text-xl text-gray-600 max-w-3xl mx-auto'>
            See what our users say about their experience with SpendLens and how it changed their financial lives.
          </p>
        </div>

        {/* Stats */}
        <div className='grid grid-cols-1 md:grid-cols-4 gap-8 mb-16'>
          <div className='text-center'>
            <div className='text-3xl font-bold text-blue-600 mb-2'>10,000+</div>
            <div className='text-gray-600'>Active Users</div>
          </div>
          <div className='text-center'>
            <div className='text-3xl font-bold text-green-600 mb-2'>4.9★</div>
            <div className='text-gray-600'>App Store Rating</div>
          </div>
          <div className='text-center'>
            <div className='text-3xl font-bold text-purple-600 mb-2'>$2M+</div>
            <div className='text-gray-600'>Money Saved</div>
          </div>
          <div className='text-center'>
            <div className='text-3xl font-bold text-orange-600 mb-2'>98%</div>
            <div className='text-gray-600'>Satisfaction Rate</div>
          </div>
        </div>

        {/* Testimonials Grid */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8'>
          {testimonials.map((testimonial, index) => (
            <Card
              key={index}
              className='group hover:shadow-xl transition-all duration-300 border-0 shadow-md relative overflow-hidden'
            >
              {/* Quote decoration */}
              <div className='absolute top-4 right-4 opacity-10 group-hover:opacity-20 transition-opacity'>
                <Quote className='w-12 h-12 text-blue-600' />
              </div>

              <CardContent className='p-6'>
                {/* Rating */}
                <div className='flex items-center space-x-1 mb-4'>
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className='w-4 h-4 fill-yellow-400 text-yellow-400' />
                  ))}
                </div>

                {/* Content */}
                <p className='text-gray-700 mb-6 leading-relaxed'>"{testimonial.content}"</p>

                {/* User Info */}
                <div className='flex items-center space-x-3 mb-4'>
                  <Avatar className='w-10 h-10'>
                    <AvatarFallback className='bg-gradient-to-br from-blue-600 to-purple-600 text-white'>
                      {testimonial.avatar}
                    </AvatarFallback>
                  </Avatar>
                  <div className='flex-1'>
                    <div className='font-semibold text-gray-900'>{testimonial.name}</div>
                    <div className='text-sm text-gray-500'>
                      {testimonial.role} at {testimonial.company}
                    </div>
                  </div>
                </div>

                {/* Savings badge */}
                <Badge variant='secondary' className='bg-green-100 text-green-700 hover:bg-green-200'>
                  {testimonial.savings}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className='text-center mt-16'>
          <p className='text-gray-600 mb-4'>Join thousands of satisfied users who transformed their financial lives</p>
          <div className='flex items-center justify-center space-x-4 text-sm text-gray-500'>
            <div className='flex items-center space-x-1'>
              <Star className='w-4 h-4 fill-yellow-400 text-yellow-400' />
              <span>4.9/5 rating</span>
            </div>
            <span>•</span>
            <span>10,000+ downloads</span>
            <span>•</span>
            <span>Featured on App Store</span>
          </div>
        </div>
      </div>
    </section>
  )
}
