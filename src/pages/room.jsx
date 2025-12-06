import { useParams } from 'react-router-dom'
import YouTubePlayer from '../components/YoutubePlayer'

export default function Room() {
    const { id } = useParams()
    return (
        <div className="min-h-screen bg-gray-100">
            <div className="container mx-auto p-4 flex flex-col items-center justify-center">
                <h1 className="text-xl font-bold mb-4">
                    Room ID: <span className="text-blue-600">{id}</span>
                </h1>
                <YouTubePlayer roomCode={id} />
            </div>
        </div>
    )
}
