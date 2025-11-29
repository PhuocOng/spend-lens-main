import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Eye, EyeOff, Mail, Lock, Wallet, ArrowLeft, User } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { type SignUpFormData, signUpSchema } from '@/lib/schemas/auth.schema'
import { useSignUp } from '@/lib/hooks/use-auth'
import { useToast } from '@/lib/hooks/use-toast'
import { useAuthStore } from '@/app/stores/auth-store'

export const Route = createFileRoute('/_auth/signup/')({
  head: () => ({
    title: 'Sign Up - SpendLens',
    meta: [
      {
        name: 'description',
        content: 'Create your SpendLens account and start managing your personal finances today',
      },
    ],
  }),
  component: RouteComponent,
})

function RouteComponent() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const router = useRouter()
  const { toast } = useToast()
  const { setPendingEmail } = useAuthStore()

  const signUpMutation = useSignUp({
    onError: (error) => {
      toast({
        title: 'Sign up failed',
        description: error.message || 'Something went wrong. Please try again.',
        variant: 'destructive',
      })
    },
  })

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
  })

  const onSubmit = async (data: SignUpFormData) => {
    try {
      // Save email to store for OTP verification
      setPendingEmail(data.email)

      await signUpMutation.mutateAsync(data)
      const toastResult = toast({
        title: 'Account created successfully!',
        description: 'Please check your email for verification code.',
        variant: 'success',
      })

      // Wait 1 second, then dismiss toast and redirect to OTP page
      setTimeout(() => {
        toastResult.dismiss()
        router.navigate({ to: '/verify-otp' })
      }, 1000)
    } catch (error) {
      // Error handling is managed by the mutation onError
      console.error('Signup failed:', error)
    }
  }

  return (
    <div className='min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4'>
      <div className='w-full max-w-md'>
        {/* Back to Home Link */}
        <Link to='/' className='inline-flex items-center text-gray-600 hover:text-blue-600 mb-8 transition-colors'>
          <ArrowLeft className='w-4 h-4 mr-2' />
          Back to Home
        </Link>

        <Card className='border-0 shadow-xl'>
          <CardHeader className='space-y-4 pb-8'>
            {/* Logo */}
            <div className='flex justify-center'>
              <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-purple-600'>
                <Wallet className='h-6 w-6 text-white' />
              </div>
            </div>

            <div className='text-center space-y-2'>
              <CardTitle className='text-2xl font-bold text-gray-900'>Create your account</CardTitle>
              <CardDescription className='text-gray-600'>Start managing your expenses with SpendLens</CardDescription>
            </div>
          </CardHeader>

          <CardContent className='space-y-6'>
            <form onSubmit={handleSubmit(onSubmit)} className='space-y-6'>
              {/* Name Fields Row */}
              <div className='grid grid-cols-2 gap-4'>
                {/* First Name Field */}
                <div className='space-y-2'>
                  <Label htmlFor='firstName' className='text-sm font-medium text-gray-700'>
                    First Name
                  </Label>
                  <div className='relative'>
                    <User className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5' />
                    <Input
                      id='firstName'
                      type='text'
                      placeholder='John'
                      className='pl-10 h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500'
                      {...register('firstName')}
                    />
                  </div>
                  {errors.firstName && <p className='text-sm text-red-600'>{errors.firstName.message}</p>}
                </div>

                {/* Last Name Field */}
                <div className='space-y-2'>
                  <Label htmlFor='lastName' className='text-sm font-medium text-gray-700'>
                    Last Name
                  </Label>
                  <div className='relative'>
                    <User className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5' />
                    <Input
                      id='lastName'
                      type='text'
                      placeholder='Doe'
                      className='pl-10 h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500'
                      {...register('lastName')}
                    />
                  </div>
                  {errors.lastName && <p className='text-sm text-red-600'>{errors.lastName.message}</p>}
                </div>
              </div>

              {/* Email Field */}
              <div className='space-y-2'>
                <Label htmlFor='email' className='text-sm font-medium text-gray-700'>
                  Email
                </Label>
                <div className='relative'>
                  <Mail className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5' />
                  <Input
                    id='email'
                    type='email'
                    placeholder='john.doe@example.com'
                    className='pl-10 h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500'
                    {...register('email')}
                  />
                </div>
                {errors.email && <p className='text-sm text-red-600'>{errors.email.message}</p>}
              </div>

              {/* Password Field */}
              <div className='space-y-2'>
                <Label htmlFor='password' className='text-sm font-medium text-gray-700'>
                  Password
                </Label>
                <div className='relative'>
                  <Lock className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5' />
                  <Input
                    id='password'
                    type={showPassword ? 'text' : 'password'}
                    placeholder='Create a strong password'
                    className='pl-10 pr-10 h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500'
                    {...register('password')}
                  />
                  <button
                    type='button'
                    className='absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600'
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className='h-5 w-5' /> : <Eye className='h-5 w-5' />}
                  </button>
                </div>
                {errors.password && <p className='text-sm text-red-600'>{errors.password.message}</p>}
              </div>

              {/* Confirm Password Field */}
              <div className='space-y-2'>
                <Label htmlFor='confirmPassword' className='text-sm font-medium text-gray-700'>
                  Confirm Password
                </Label>
                <div className='relative'>
                  <Lock className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5' />
                  <Input
                    id='confirmPassword'
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder='Confirm your password'
                    className='pl-10 pr-10 h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500'
                    {...register('confirmPassword')}
                  />
                  <button
                    type='button'
                    className='absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600'
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? <EyeOff className='h-5 w-5' /> : <Eye className='h-5 w-5' />}
                  </button>
                </div>
                {errors.confirmPassword && <p className='text-sm text-red-600'>{errors.confirmPassword.message}</p>}
              </div>

              {/* Submit Button */}
              <Button
                type='submit'
                className='w-full h-12 text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-all duration-200'
                disabled={isSubmitting || signUpMutation.isPending}
              >
                {isSubmitting || signUpMutation.isPending ? (
                  <div className='flex items-center'>
                    <div className='w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2'></div>
                    Creating account...
                  </div>
                ) : (
                  'Create account'
                )}
              </Button>
            </form>
          </CardContent>

          <CardFooter className='pt-6'>
            <div className='w-full text-center'>
              <p className='text-sm text-gray-600'>
                Already have an account?{' '}
                <Link to='/signin' className='font-medium text-blue-600 hover:text-blue-500 transition-colors'>
                  Sign in
                </Link>
              </p>
            </div>
          </CardFooter>
        </Card>

        {/* Additional Info */}
        <div className='mt-8 text-center'>
          <p className='text-xs text-gray-500'>
            By creating an account, you agree to our{' '}
            <a href='#' className='underline hover:text-gray-700'>
              Terms of Service
            </a>{' '}
            and{' '}
            <a href='#' className='underline hover:text-gray-700'>
              Privacy Policy
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
