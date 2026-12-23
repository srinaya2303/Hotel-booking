
import React, { useEffect } from 'react'
import { useAppContext } from '../conext/AppContext'
import { useParams, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'

const Loader = () => {

    const { navigate, axios, getToken } = useAppContext()
    const { nextUrl } = useParams()
    const [searchParams] = useSearchParams()

    useEffect(() => {
        const sessionId = searchParams.get('session_id')

        const verifyAndRedirect = async () => {
            if (sessionId) {
                try {
                    const token = await getToken()
                    if (token) {
                        const { data } = await axios.post(
                            '/api/bookings/verify-payment',
                            { sessionId },
                            { headers: { Authorization: `Bearer ${token}` } }
                        )
                        if (data.success) {
                            toast.success('Payment successful!')
                        }
                    }
                } catch (error) {
                    console.error('Payment verification error:', error)
                }
                if (nextUrl) {
                    navigate(`/${nextUrl}`)
                }
                return
            }

            if (nextUrl) {
                const timer = setTimeout(() => {
                    navigate(`/${nextUrl}`)
                }, 3000)
                return () => clearTimeout(timer)
            }
        }

        verifyAndRedirect()
    }, [nextUrl, searchParams, navigate, axios, getToken])

    return (
        <div className='flex justify-center items-center h-screen'>
            <div className='animate-spin rounded-full h-24 w-24 border-4 border-gray-300 border-t-primary'></div>
        </div>
    )
}

export default Loader
