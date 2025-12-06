import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createRoom } from '../firebase/room'

export default function Home() {
    const [roomCode, setRoomCode] = useState('')
    const [roomName, setRoomName] = useState('')
    const navigate = useNavigate()

    const handleJoinRoom = (e) => {
        e.preventDefault()
        if (roomCode.trim()) {
            // need to validate room
            navigate(`/room/${roomCode}`)
        }
    }

    const handleCreateRoom = (e) => {
        e.preventDefault()
        createRoom('4VXNMVYu5e0', roomName).then((newroomCode) =>
            navigate(`/room/${newroomCode}`)
        )
    }

    return (
        <div className='min-h-screen bg-gray-100'>
        <div className="container mx-auto p-4 flex flex-col items-center justify-center min-h-screen bg-gray-100">
            <h1 className="text-3xl md:text-4xl font-bold mb-4 text-blue-600 text-center">
                Welcome to the Sync-Tune
            </h1>
            <p className="md:text-lg text-gray-700 text-center">
                Listen to YouTube music together with friends, in sync.
            </p>
            <div className='flex mt-6 flex-col items-center gap-4'>
            <form onSubmit={handleJoinRoom}>
                <input
                    onChange={(e) => setRoomCode(e.target.value)}
                    type="text"
                    maxLength="6"
                    pattern="[A-Z0-9]{1,6}"
                    className="px-4 py-2 w-40 text-center border rounded-l focus:outline-none"
                    placeholder="Enter room id"
                    required
                />
                <input
                    type="submit"
                    className="px-4 w-36 py-2 bg-blue-500 text-white rounded-r hover:bg-blue-600"
                    value={'Join Room'}
                />
            </form>
            <form onSubmit={handleCreateRoom}>
                <input
                    onChange={(e) => setRoomName(e.target.value)}
                    type="text"
                    maxLength="10"
                    pattern=".{1,10}"
                    className="px-4 py-2 w-40 text-center border rounded-l focus:outline-none"
                    placeholder="Enter room name"
                    required
                />
                <input
                    type="submit"
                    className="px-4 py-2 w-36 bg-green-500 text-white rounded-r hover:bg-green-600"
                    value={'Create Room'}
                />
            </form>

            </div>
        </div>
        </div>
    )
}
