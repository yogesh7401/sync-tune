import { doc, setDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase'

export async function createRoom(videoId, roomName) {
    const roomId = crypto.randomUUID()
    const roomCode = roomId.slice(0, 6).toUpperCase()

    await setDoc(doc(db, 'rooms', roomId), {
        roomCode,
        roomName,
        videoId,
        createdAt: serverTimestamp(),
        isLive: true,
    })

    return roomCode
}

export async function endRoom(roomId) {
    await setDoc(
        doc(db, 'rooms', roomId),
        {
            isLive: false,
            endedAt: serverTimestamp(),
        },
        { merge: true }
    )
}
