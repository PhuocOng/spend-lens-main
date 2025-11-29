import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, Mail, RefreshCw } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { useToast } from '@/lib/hooks/use-toast'
import { useVerifyOtp, useResendVerification } from '@/lib/hooks/use-auth'
import { useAuthStore } from '@/app/stores/auth-store'

const otpSchema = z.object({
  otp: z.string().min(6, 'OTP must be 6 digits').max(6, 'OTP must be 6 digits'),
})

type OtpFormData = z.infer<typeof otpSchema>

export const Route = createFileRoute('/_auth/verify-otp/')({
  head: () => ({
    title: 'Verify Email - SpendLens',
    meta: [
      {
        name: 'description',
        content: 'Verify your email address to complete your SpendLens account setup',
      },
    ],
  }),
  component: RouteComponent,
})

function RouteComponent() {
  const router = useRouter()
  const { toast } = useToast()
  const { pendingEmail: email, setPendingEmail } = useAuthStore()

  const [timeLeft, setTimeLeft] = useState(300) // 5 minutes in seconds
  const [canResend, setCanResend] = useState(false)

  const verifyOtpMutation = useVerifyOtp({
    onError: (error) => {
      toast({
        title: 'Verification failed',
        description: error.message || 'Invalid OTP. Please try again.',
        variant: 'destructive',
      })
    },
  })

  const resendOtpMutation = useResendVerification({
    onSuccess: () => {
      toast({
        title: 'OTP sent successfully',
        description: 'A new verification code has been sent to your email.',
        variant: 'success',
      })
      setTimeLeft(300) // Reset timer
      setCanResend(false)
    },
    onError: (error) => {
      toast({
        title: 'Failed to resend OTP',
        description: error.message || 'Something went wrong. Please try again.',
        variant: 'destructive',
      })
    },
  })

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OtpFormData>({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      otp: '',
    },
  })

  // Countdown timer
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1)
      }, 1000)
      return () => clearTimeout(timer)
    } else {
      setCanResend(true)
    }
  }, [timeLeft])

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  const onSubmit = async (data: OtpFormData) => {
    try {
      await verifyOtpMutation.mutateAsync({ email: email!, otp: data.otp })

      // Clear pending email from store
      setPendingEmail(null)

      const toastResult = toast({
        title: 'Email verified successfully!',
        description: 'Your account is now verified. Please sign in to continue.',
        variant: 'success',
      })

      // Wait 1 second, then dismiss toast and redirect to login
      setTimeout(() => {
        toastResult.dismiss()
        router.navigate({ to: '/signin' })
      }, 1000)
    } catch (error) {
      // Error handling is managed by the mutation onError
      console.error('OTP verification failed:', error)
    }
  }

  const handleResend = async () => {
    if (!canResend || !email) return

    try {
      await resendOtpMutation.mutateAsync(email)
    } catch (error) {
      // Error handling is managed by the mutation onError
      console.error('Resend OTP failed:', error)
    }
  }

  const handleBackToSignup = () => {
    router.navigate({ to: '/signup' })
  }

  if (!email) {
    // Redirect to signup if no email provided
    router.navigate({ to: '/signup' })
    return null
  }

  return (
    <div className='min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4'>
      <div className='w-full max-w-md'>
        {/* Back to Signup Link */}
        <button
          onClick={handleBackToSignup}
          className='inline-flex items-center text-gray-600 hover:text-blue-600 mb-8 transition-colors'
        >
          <ArrowLeft className='w-4 h-4 mr-2' />
          Back to Sign up
        </button>

        <Card className='border-0 shadow-xl'>
          <CardHeader className='space-y-4 pb-8'>
            {/* Icon */}
            <div className='flex justify-center'>
              <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-purple-600'>
                <Mail className='h-6 w-6 text-white' />
              </div>
            </div>

            <div className='text-center space-y-2'>
              <CardTitle className='text-2xl font-bold text-gray-900'>Verify your email</CardTitle>
              <CardDescription className='text-gray-600'>
                We've sent a verification code to
                <br />
                <span className='font-medium text-gray-900'>{email}</span>
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className='space-y-6'>
            <form onSubmit={handleSubmit(onSubmit)} className='space-y-6'>
              {/* OTP Input */}
              <div className='space-y-2'>
                <div className='flex justify-center'>
                  <Controller
                    name='otp'
                    control={control}
                    render={({ field }) => (
                      <InputOTP
                        maxLength={6}
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        disabled={isSubmitting || verifyOtpMutation.isPending}
                      >
                        <InputOTPGroup>
                          <InputOTPSlot index={0} className='w-12 h-12 text-lg font-semibold' />
                          <InputOTPSlot index={1} className='w-12 h-12 text-lg font-semibold' />
                          <InputOTPSlot index={2} className='w-12 h-12 text-lg font-semibold' />
                          <InputOTPSlot index={3} className='w-12 h-12 text-lg font-semibold' />
                          <InputOTPSlot index={4} className='w-12 h-12 text-lg font-semibold' />
                          <InputOTPSlot index={5} className='w-12 h-12 text-lg font-semibold' />
                        </InputOTPGroup>
                      </InputOTP>
                    )}
                  />
                </div>
                {errors.otp && <p className='text-sm text-red-600 text-center'>{errors.otp.message}</p>}
              </div>

              {/* Submit Button */}
              <Button
                type='submit'
                className='w-full h-12 text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-all duration-200'
                disabled={isSubmitting || verifyOtpMutation.isPending}
              >
                {isSubmitting || verifyOtpMutation.isPending ? (
                  <div className='flex items-center'>
                    <div className='w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2'></div>
                    Verifying...
                  </div>
                ) : (
                  'Verify Email'
                )}
              </Button>
            </form>

            {/* Resend Section */}
            <div className='text-center space-y-4'>
              <p className='text-sm text-gray-600'>Didn't receive the code?</p>

              {!canResend ? (
                <p className='text-sm font-medium text-blue-600'>Resend available in {formatTime(timeLeft)}</p>
              ) : (
                <Button
                  variant='ghost'
                  onClick={handleResend}
                  disabled={resendOtpMutation.isPending}
                  className='text-blue-600 hover:text-blue-700 hover:bg-blue-50'
                >
                  {resendOtpMutation.isPending ? (
                    <div className='flex items-center'>
                      <RefreshCw className='w-4 h-4 mr-2 animate-spin' />
                      Sending...
                    </div>
                  ) : (
                    <div className='flex items-center'>
                      <RefreshCw className='w-4 h-4 mr-2' />
                      Resend Code
                    </div>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Additional Info */}
        <div className='mt-8 text-center'>
          <p className='text-xs text-gray-500'>Make sure to check your spam folder if you don't see the email.</p>
        </div>
      </div>
    </div>
  )
}
