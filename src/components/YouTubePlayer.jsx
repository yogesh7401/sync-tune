import { useEffect, useRef, useState } from 'react'
import YouTube from 'react-youtube'
import { db } from '../firebase'
import {
    collection,
    query,
    where,
    onSnapshot,
    updateDoc,
    doc,
} from 'firebase/firestore'

export default function YouTubePlayer({ roomCode }) {
    const [roomData, setRoomData] = useState(null)
    const [videoUrl, setVideoUrl] = useState('')
    const [isPlaying, setIsPlaying] = useState(false)

    const playerRef = useRef(null)
    const ignoreEvents = useRef(false)
    const lastSeek = useRef(0)

    const extractYouTubeId = (url) => {
        try {
            const u = new URL(url)

            if (u.hostname === 'youtu.be') return u.pathname.substring(1)
            if (u.searchParams.get('v')) return u.searchParams.get('v')
            if (u.pathname.includes('/embed/')) return u.pathname.split('/embed/')[1]

            return u.pathname.split('/').pop()
        } catch {
            return null
        }
    }

    const updateVideo = async () => {
        const videoId = extractYouTubeId(videoUrl)
        if (!videoId) {
            alert('Invalid YouTube URL')
            return
        }

        const roomRef = doc(db, 'rooms', roomData.id)
        await updateDoc(roomRef, {
            videoId,
            event: 'PLAY',
            position: 0,
            updatedAt: Date.now(),
        })

        setVideoUrl('')
    }

    useEffect(() => {
        const roomsCollection = collection(db, 'rooms')
        const q = query(roomsCollection, where('roomCode', '==', roomCode))

        const unsubscribe = onSnapshot(q, (snap) => {
            snap.forEach((docSnap) => {
                const data = docSnap.data()
                
                setRoomData({ id: docSnap.id, ...data })

                if (!playerRef.current) return
                ignoreEvents.current = true

                // Load new video if changed
                if (data.videoId && playerRef.current.getVideoData().video_id !== data.videoId) {
                    playerRef.current.loadVideoById(data.videoId, data.position || 0)
                } else {
                    playerRef.current.seekTo(data.position || 0, true)
                }
                
                // Play or pause based on host event
                if ((data.event === 'PLAY' || data.event === 'SEEK') && !isPlaying) {
                    setIsPlaying(true);
                    playerRef.current.playVideo()
                }
                if (data.event === 'PAUSE') {
                    setIsPlaying(false);
                    playerRef.current.pauseVideo()
                }

                setTimeout(() => (ignoreEvents.current = false), 300)
            })
        })

        return () => unsubscribe()
    }, [roomCode])

    const updateEvent = async (eventType) => {
        if (!roomData || !playerRef.current) return
        if (ignoreEvents.current) return

        const pos = playerRef.current.getCurrentTime()
        const roomRef = doc(db, 'rooms', roomData.id)

        await updateDoc(roomRef, {
            event: eventType,
            position: pos,
            updatedAt: Date.now(),
        })
    }

    const onStateChange = (event) => {
        const state = event.data
        
        if (!playerRef.current) playerRef.current = event.target
        if (ignoreEvents.current) return
        if (state === 2) {
            if (Date.now() - lastSeek.current < 800) return
            updateEvent('PAUSE')
        }
        if (state === 3) {
            lastSeek.current = Date.now()
            updateEvent('SEEK')
        }
    }

    if (!roomData) return <p>Loading room…</p>

    return (
        <div style={{ padding: 20, margin: '0 auto' }}>
            <h2 style={{ fontWeight: 600, marginBottom: 15 }}>🎧 Room: {roomData.roomName}</h2>

             <div style={{ display: 'flex', gap: '8px', marginBottom: 15 }}>
                <input
                    type="text"
                    placeholder="Paste YouTube URL…"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    style={{
                        flex: 1,
                        padding: '10px',
                        borderRadius: 8,
                        border: '1px solid #ccc',
                        fontSize: 15,
                    }}
                />
                <button
                    onClick={() => updateVideo()}
                    style={{
                        padding: '10px 14px',
                        borderRadius: 8,
                        background: '#2563eb',
                        color: 'white',
                        border: 'none',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                    }}
                >
                    Load
                </button>
            </div>
            <YouTube
                iframeClassName='w-full aspect-video'
                videoId={roomData.videoId}
                opts={{
                    playerVars: { controls: 1 },
                }}
                onReady={(e) => (playerRef.current = e.target)}
                onStateChange={onStateChange}
            />
        </div>
    )
}
