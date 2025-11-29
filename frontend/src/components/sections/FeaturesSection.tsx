import {
  TrendingUp,
  DollarSign,
  PieChart,
  Target,
  Shield,
  Smartphone,
  BarChart3,
  Bell,
  CreditCard,
  Users,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default function FeaturesSection() {
  const features = [
    {
      icon: TrendingUp,
      title: 'Smart Analytics',
      description:
        'Get deep insights into your spending patterns with AI-powered analytics and personalized recommendations.',
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      badge: 'AI-Powered',
    },
    {
      icon: DollarSign,
      title: 'Auto Categorization',
      description: 'Automatically categorize your transactions using machine learning for effortless expense tracking.',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      badge: 'Automatic',
    },
    {
      icon: Target,
      title: 'Goal Tracking',
      description: 'Set and monitor financial goals with visual progress tracking and milestone celebrations.',
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
      badge: 'Goals',
    },
    {
      icon: PieChart,
      title: 'Budget Management',
      description: 'Create flexible budgets, track spending limits, and receive alerts before you overspend.',
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
      badge: 'Budgets',
    },
    {
      icon: BarChart3,
      title: 'Visual Reports',
      description: 'Beautiful charts and graphs make it easy to understand your financial health at a glance.',
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100',
      badge: 'Reports',
    },
    {
      icon: Bell,
      title: 'Smart Alerts',
      description: 'Stay informed with intelligent notifications about unusual spending and budget limits.',
      color: 'text-red-600',
      bgColor: 'bg-red-100',
      badge: 'Alerts',
    },
    {
      icon: CreditCard,
      title: 'Bank Sync',
      description: 'Connect multiple bank accounts and credit cards for a complete financial overview.',
      color: 'text-teal-600',
      bgColor: 'bg-teal-100',
      badge: 'Sync',
    },
    {
      icon: Shield,
      title: 'Bank-Grade Security',
      description: '256-bit encryption and multi-factor authentication keep your financial data safe.',
      color: 'text-gray-600',
      bgColor: 'bg-gray-100',
      badge: 'Secure',
    },
    {
      icon: Smartphone,
      title: 'Mobile First',
      description: 'Beautiful native apps for iOS and Android with offline support and real-time sync.',
      color: 'text-pink-600',
      bgColor: 'bg-pink-100',
      badge: 'Mobile',
    },
  ]

  return (
    <section id='features' className='py-20 bg-white'>
      <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
        {/* Section Header */}
        <div className='text-center mb-16'>
          <Badge className='mb-4 bg-blue-100 text-blue-700'>Features</Badge>
          <h2 className='text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6'>
            Everything You Need to{' '}
            <span className='bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent'>
              Master Your Money
            </span>
          </h2>
          <p className='text-xl text-gray-600 max-w-3xl mx-auto'>
            Powerful features designed to simplify your financial life and help you make better money decisions.
          </p>
        </div>

        {/* Features Grid */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8'>
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <Card
                key={index}
                className='group hover:shadow-xl transition-all duration-300 border-0 shadow-md hover:-translate-y-2 h-full flex flex-col'
              >
                <CardHeader className='pb-4'>
                  <div className='flex items-center justify-between mb-4'>
                    <div
                      className={`p-3 rounded-xl ${feature.bgColor} group-hover:scale-110 transition-transform duration-300`}
                    >
                      <Icon className={`h-6 w-6 ${feature.color}`} />
                    </div>
                    <Badge variant='secondary' className='text-xs'>
                      {feature.badge}
                    </Badge>
                  </div>
                  <CardTitle className='text-xl font-semibold text-gray-900 group-hover:text-blue-600 transition-colors'>
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className='pt-0 flex flex-col h-full'>
                  <p className='text-muted-foreground leading-relaxed flex-grow'>{feature.description}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Bottom CTA */}
        <div className='text-center mt-16'>
          <p className='text-gray-600 mb-4'>Join over 10,000 users who are already taking control of their finances</p>
          <div className='flex items-center justify-center space-x-2 text-sm text-gray-500'>
            <Users className='h-4 w-4' />
            <span>Trusted by 10,000+ users worldwide</span>
          </div>
        </div>
      </div>
    </section>
  )
}
