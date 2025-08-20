'use client'

import Sidebar from '../dashboard/components/Sidebar' 
import Topbar from '../dashboard/components/Topbar'

export default function LeadForm() {
    // const [formData, setFormData] = useState({
    //     name: '',
    //     phone: '',
    //     city: '',
    //     service: '',
    // })

    // const [, setMessage] = useState('')
    // const [, setError] = useState('')

    // const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    //     setFormData({ ...formData, [e.target.name]: e.target.value })
    // }

    // const handleSubmit = async (e: React.FormEvent) => {
    //     e.preventDefault()
    //     setMessage('')
    //     setError('')

    //     try {
    //         const res = await fetch('/api/leads', {
    //             method: 'POST',
    //             headers: { 'Content-Type': 'application/json' },
    //             body: JSON.stringify(formData),
    //         })

    //         const result = await res.text()
    //         if (res.ok) {
    //             setMessage(result)
    //             setFormData({ name: '', phone: '', city: '', service: '' })
    //         } else {
    //             setError(result || 'Something went wrong')
    //         }
    //     } catch (err) {
    //         setError('Failed to submit. Please try again later.')
    //     }
    // }

    return (
        <div className="flex h-screen bg-gray-100 overflow-x-hidden">
            <Sidebar />

            <div className="flex flex-col flex-1 overflow-x-hidden">
                <Topbar />

                <div className="flex justify-center items-start mt-10 px-4">
                    <div className="w-full bg-white p-6 rounded shadow">
                        <h2 className="text-2xl font-semibold mb-4 text-gray-800">
                            Get a Free Construction Quote
                        </h2>

                        <div className="flex justify-end ">
                            <a
                                href="https://forms.gle/vTPfi4heB9omYJfJ7"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <button className="bg-blue-600 text-white px-2 py-2 rounded hover:bg-blue-700 transition ">
                                    Open Form
                                </button>
                            </a>
                        </div>

                        <a
                            href="https://wa.me/919876543210?text=Hello%2C%20I%27m%20interested%20in%20your%20construction%20services"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-green-500 text-white px-4 py-2 rounded inline-block mb-4"
                        >
                            Chat on WhatsApp
                        </a>

                        <iframe
                            src="https://forms.gle/vTPfi4heB9omYJfJ7"
                            width="100%"
                            height="800"
                            className="w-full"
                        >
                            Loading…
                        </iframe>
                    </div>
                </div>

            </div>
        </div>
    )
}
