import { Link } from '@tanstack/react-router'
import { Wallet, Github, Twitter, Linkedin, Mail, Phone, MapPin } from 'lucide-react'

export default function Footer() {
  const footerLinks = {
    product: [
      { name: 'Features', href: '#features' },
      { name: 'Pricing', href: '#pricing' },
      { name: 'Security', href: '#security' },
      { name: 'Roadmap', href: '#roadmap' },
    ],
    company: [
      { name: 'About Us', href: '#about' },
      { name: 'Careers', href: '#careers' },
      { name: 'Blog', href: '#blog' },
      { name: 'Contact', href: '#contact' },
    ],
    support: [
      { name: 'Help Center', href: '#help' },
      { name: 'Community', href: '#community' },
      { name: 'API Documentation', href: '#api-docs' },
      { name: 'Status Page', href: '#status' },
    ],
    legal: [
      { name: 'Privacy Policy', href: '#privacy' },
      { name: 'Terms of Service', href: '#terms' },
      { name: 'Cookie Policy', href: '#cookies' },
      { name: 'GDPR', href: '#gdpr' },
    ],
  }

  const socialLinks = [
    { name: 'Twitter', icon: Twitter, href: '#twitter' },
    { name: 'LinkedIn', icon: Linkedin, href: '#linkedin' },
    { name: 'GitHub', icon: Github, href: '#github' },
  ]

  const contactInfo = [
    { icon: Mail, text: 'contact@spendlens.com' },
    { icon: Phone, text: '+1 (555) 123-4567' },
    { icon: MapPin, text: 'San Francisco, CA' },
  ]

  return (
    <footer className='bg-gray-900 text-white'>
      {/* Newsletter Section */}
      {/* <div className='border-b border-gray-800'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8 py-12'>
          <div className='max-w-2xl mx-auto text-center'>
            <h3 className='text-2xl font-bold mb-4'>Stay Updated</h3>
            <p className='text-gray-400 mb-6'>
              Get the latest updates about new features and financial tips delivered to your inbox.
            </p>
            <div className='flex flex-col sm:flex-row gap-3 max-w-md mx-auto'>
              <input
                type='email'
                placeholder='Enter your email'
                className='flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
              />
              <Button className='bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700'>
                Subscribe
              </Button>
            </div>
          </div>
        </div>
      </div> */}

      {/* Main Footer Content */}
      <div className='container mx-auto px-4 sm:px-6 lg:px-8 py-16'>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8 lg:gap-12'>
          {/* Brand Column */}
          <div className='lg:col-span-2'>
            <Link to='/' className='flex items-center space-x-2 mb-4'>
              <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600'>
                <Wallet className='h-5 w-5 text-white' />
              </div>
              <span className='text-xl font-bold'>SpendLens</span>
            </Link>
            <p className='text-gray-400 mb-6 max-w-md'>
              Take control of your finances with our intelligent expense tracking and budgeting platform. Make smarter
              financial decisions with real-time insights.
            </p>

            {/* Contact Info */}
            <div className='space-y-3'>
              {contactInfo.map((item, index) => (
                <div key={index} className='flex items-center space-x-3 text-sm text-gray-400'>
                  <item.icon className='h-4 w-4' />
                  <span>{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Product Links */}
          <div>
            <h4 className='text-lg font-semibold mb-4'>Product</h4>
            <ul className='space-y-3'>
              {footerLinks.product.map((link) => (
                <li key={link.name}>
                  <a href={link.href} className='text-gray-400 hover:text-white transition-colors duration-200'>
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h4 className='text-lg font-semibold mb-4'>Company</h4>
            <ul className='space-y-3'>
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <a href={link.href} className='text-gray-400 hover:text-white transition-colors duration-200'>
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h4 className='text-lg font-semibold mb-4'>Support</h4>
            <ul className='space-y-3'>
              {footerLinks.support.map((link) => (
                <li key={link.name}>
                  <a href={link.href} className='text-gray-400 hover:text-white transition-colors duration-200'>
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h4 className='text-lg font-semibold mb-4'>Legal</h4>
            <ul className='space-y-3'>
              {footerLinks.legal.map((link) => (
                <li key={link.name}>
                  <a href={link.href} className='text-gray-400 hover:text-white transition-colors duration-200'>
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className='border-t border-gray-800'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8 py-6'>
          <div className='flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0'>
            <div className='text-sm text-gray-400'>© 2025 SpendLens. All rights reserved.</div>

            {/* Social Links */}
            <div className='flex items-center space-x-4'>
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  className='text-gray-400 hover:text-white transition-colors duration-200'
                  aria-label={social.name}
                >
                  <social.icon className='h-5 w-5' />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
