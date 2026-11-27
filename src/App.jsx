
import { useEffect, useState } from 'react'
import axios from 'axios'

function App() {
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)

  const [search, setSearch] = useState('')
  const [selectedGenre, setSelectedGenre] = useState('All')

  const [playlists, setPlaylists] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('tuneflow_playlists')) || []
    } catch {
      return []
    }
  })

  const [playlistName, setPlaylistName] = useState('')
  const [selectedPlaylist, setSelectedPlaylist] = useState(null)

  const [editingPlaylist, setEditingPlaylist] = useState(null)
  const [newPlaylistName, setNewPlaylistName] = useState('')

  const [currentSong, setCurrentSong] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)

  // Fetch songs from JSON file
  useEffect(() => {
    axios
      .get('/songs.json')
      .then((response) => {
        setSongs(response.data)
        setLoading(false)
      })
      .catch((error) => {
        console.error('Error loading songs:', error)
        setLoading(false)
      })
  }, [])

  // Save playlists in localStorage
  useEffect(() => {
    localStorage.setItem('tuneflow_playlists', JSON.stringify(playlists))
  }, [playlists])

  // Search and genre filter
  const filteredSongs = songs.filter((song) => {
    const matchesSearch =
      song.title.toLowerCase().includes(search.toLowerCase()) ||
      song.artist.toLowerCase().includes(search.toLowerCase())

    const matchesGenre =
      selectedGenre === 'All' || song.genre === selectedGenre

    return matchesSearch && matchesGenre
  })

  const genres = ['All', ...new Set(songs.map((song) => song.genre))]

  // Create playlist
  const createPlaylist = () => {
    const name = playlistName.trim()

    if (!name) {
      alert('Please enter a playlist name')
      return
    }

    const alreadyExists = playlists.some(
      (playlist) => playlist.name.toLowerCase() === name.toLowerCase()
    )

    if (alreadyExists) {
      alert('Playlist already exists!')
      return
    }

    const newPlaylist = {
      id: Date.now(),
      name,
      songs: [],
    }

    setPlaylists([...playlists, newPlaylist])
    setPlaylistName('')
  }

  // Add song to playlist
  const addSongToPlaylist = (song) => {
    if (!selectedPlaylist) {
      alert('Please select a playlist first')
      return
    }

    setPlaylists((previousPlaylists) =>
      previousPlaylists.map((playlist) => {
        if (playlist.id === Number(selectedPlaylist)) {
          const alreadyAdded = playlist.songs.some(
            (item) => item.id === song.id
          )

          if (alreadyAdded) {
            alert('Song already added to this playlist!')
            return playlist
          }

          return {
            ...playlist,
            songs: [...playlist.songs, song],
          }
        }

        return playlist
      })
    )
  }

  // Remove song from playlist
  const removeSong = (playlistId, songId) => {
    setPlaylists((previousPlaylists) =>
      previousPlaylists.map((playlist) =>
        playlist.id === playlistId
          ? {
              ...playlist,
              songs: playlist.songs.filter((song) => song.id !== songId),
            }
          : playlist
      )
    )
  }

  // Delete playlist
  const deletePlaylist = (playlistId) => {
    if (!window.confirm('Are you sure you want to delete this playlist?')) {
      return
    }

    setPlaylists((previousPlaylists) =>
      previousPlaylists.filter((playlist) => playlist.id !== playlistId)
    )

    if (Number(selectedPlaylist) === playlistId) {
      setSelectedPlaylist(null)
    }
  }

  // Rename playlist
  const renamePlaylist = (playlistId) => {
    const name = newPlaylistName.trim()

    if (!name) {
      alert('Please enter a playlist name')
      return
    }

    const alreadyExists = playlists.some(
      (playlist) =>
        playlist.id !== playlistId &&
        playlist.name.toLowerCase() === name.toLowerCase()
    )

    if (alreadyExists) {
      alert('This playlist name already exists!')
      return
    }

    setPlaylists((previousPlaylists) =>
      previousPlaylists.map((playlist) =>
        playlist.id === playlistId
          ? { ...playlist, name }
          : playlist
      )
    )

    setEditingPlaylist(null)
    setNewPlaylistName('')
  }

  // Reorder songs
  const moveSong = (playlistId, index, direction) => {
    setPlaylists((previousPlaylists) =>
      previousPlaylists.map((playlist) => {
        if (playlist.id !== playlistId) return playlist

        const updatedSongs = [...playlist.songs]
        const newIndex = index + direction

        if (newIndex < 0 || newIndex >= updatedSongs.length) {
          return playlist
        }

        ;[updatedSongs[index], updatedSongs[newIndex]] = [
          updatedSongs[newIndex],
          updatedSongs[index],
        ]

        return { ...playlist, songs: updatedSongs }
      })
    )
  }

  // Calculate playlist duration
  const getTotalDuration = (playlistSongs) => {
    const totalSeconds = playlistSongs.reduce(
      (total, song) => total + song.duration,
      0
    )

    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60

    return `${minutes}m ${seconds}s`
  }

  // Play song (UI only, no actual audio)
  const playSong = (song) => {
    setCurrentSong(song)
    setIsPlaying(true)
  }

  const togglePlay = () => {
    if (!currentSong && songs.length > 0) {
      playSong(songs[0])
      return
    }

    setIsPlaying(!isPlaying)
  }

  const nextSong = () => {
    if (!currentSong || songs.length === 0) return

    const currentIndex = songs.findIndex(
      (song) => song.id === currentSong.id
    )

    const nextIndex = (currentIndex + 1) % songs.length

    setCurrentSong(songs[nextIndex])
    setIsPlaying(true)
  }

  const previousSong = () => {
    if (!currentSong || songs.length === 0) return

    const currentIndex = songs.findIndex(
      (song) => song.id === currentSong.id
    )

    const previousIndex =
      (currentIndex - 1 + songs.length) % songs.length

    setCurrentSong(songs[previousIndex])
    setIsPlaying(true)
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white p-4 sm:p-6 lg:p-8 pb-28">

      {/* Header */}
      <header className="max-w-6xl mx-auto mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-green-400">
          🎵 TuneFlow
        </h1>
        <p className="text-gray-400 mt-2">
          Your music, your playlists, your vibe.
        </p>
      </header>

      <main className="max-w-6xl mx-auto">

        {/* Song Library */}
        <section className="mb-10">
          <h2 className="text-2xl font-bold mb-5">
            Music Library
          </h2>

          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            <input
              type="text"
              placeholder="Search songs or artists..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 outline-none focus:border-green-400"
            />

            <select
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 outline-none focus:border-green-400"
            >
              {genres.map((genre) => (
                <option key={genre} value={genre}>
                  {genre}
                </option>
              ))}
            </select>
          </div>

          {/* Songs */}
          {loading ? (
            <p className="text-gray-400 text-center py-8">
              Loading songs...
            </p>
          ) : filteredSongs.length === 0 ? (
            <p className="text-gray-400 text-center py-8">
              No songs found.
            </p>
          ) : (
            <div className="space-y-3">
              {filteredSongs.map((song) => (
                <div
                  key={song.id}
                  className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <h3 className="font-semibold text-lg truncate">
                      {song.title}
                    </h3>

                    <p className="text-gray-400 text-sm">
                      {song.artist} • {song.genre}
                    </p>

                    <p className="text-gray-500 text-xs mt-1">
                      {Math.floor(song.duration / 60)}:
                      {String(song.duration % 60).padStart(2, '0')}
                    </p>
                  </div>

                  <div className="flex gap-2 flex-wrap">
                    <button
                      onClick={() => playSong(song)}
                      className="bg-green-500 hover:bg-green-400 text-black px-4 py-2 rounded-lg font-semibold text-sm"
                    >
                      ▶ Play
                    </button>

                    <button
                      onClick={() => addSongToPlaylist(song)}
                      className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg text-sm"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Playlist Creation */}
        <section className="mb-10">
          <h2 className="text-2xl font-bold mb-5">
            Create Playlist
          </h2>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Enter playlist name..."
              value={playlistName}
              onChange={(e) => setPlaylistName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && createPlaylist()}
              className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 outline-none focus:border-green-400"
            />

            <button
              onClick={createPlaylist}
              className="bg-green-500 hover:bg-green-400 text-black font-bold px-6 py-3 rounded-lg"
            >
              + Create Playlist
            </button>
          </div>
        </section>

        {/* Select Playlist */}
        {playlists.length > 0 && (
          <section className="mb-10">
            <h2 className="text-2xl font-bold mb-4">
              Select Playlist
            </h2>

            <select
              value={selectedPlaylist || ''}
              onChange={(e) => setSelectedPlaylist(e.target.value)}
              className="w-full sm:w-auto min-w-56 bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 outline-none"
            >
              <option value="">Choose a playlist</option>

              {playlists.map((playlist) => (
                <option key={playlist.id} value={playlist.id}>
                  {playlist.name}
                </option>
              ))}
            </select>
          </section>
        )}

        {/* My Playlists */}
        <section>
          <h2 className="text-2xl font-bold mb-5">
            My Playlists
          </h2>

          {playlists.length === 0 ? (
            <p className="text-gray-400 bg-gray-900 rounded-xl p-6 text-center">
              No playlists yet. Create your first playlist!
            </p>
          ) : (
            <div className="space-y-6">
              {playlists.map((playlist) => (
                <div
                  key={playlist.id}
                  className="bg-gray-900 border border-gray-800 rounded-xl p-4 sm:p-6"
                >
                  {/* Playlist Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">

                    <div className="min-w-0">
                      <h3 className="text-xl font-bold text-green-400 break-words">
                        {playlist.name}
                      </h3>

                      <p className="text-gray-400 text-sm mt-1">
                        {playlist.songs.length} songs •{' '}
                        {getTotalDuration(playlist.songs)}
                      </p>
                    </div>

                    <div className="flex gap-2 flex-wrap">
                      <button
                        onClick={() => {
                          setEditingPlaylist(playlist.id)
                          setNewPlaylistName(playlist.name)
                        }}
                        className="bg-blue-600 hover:bg-blue-500 px-3 py-2 rounded-lg text-sm"
                      >
                        Rename
                      </button>

                      <button
                        onClick={() => deletePlaylist(playlist.id)}
                        className="bg-red-600 hover:bg-red-500 px-3 py-2 rounded-lg text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  {/* Rename Input */}
                  {editingPlaylist === playlist.id && (
                    <div className="flex flex-col sm:flex-row gap-2 mb-4">
                      <input
                        type="text"
                        value={newPlaylistName}
                        onChange={(e) => setNewPlaylistName(e.target.value)}
                        className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 outline-none"
                        placeholder="New playlist name"
                      />

                      <button
                        onClick={() => renamePlaylist(playlist.id)}
                        className="bg-green-500 text-black px-4 py-2 rounded-lg font-semibold"
                      >
                        Save
                      </button>

                      <button
                        onClick={() => setEditingPlaylist(null)}
                        className="bg-gray-700 px-4 py-2 rounded-lg"
                      >
                        Cancel
                      </button>
                    </div>
                  )}

                  {/* Playlist Songs */}
                  {playlist.songs.length === 0 ? (
                    <p className="text-gray-500 text-sm py-4">
                      This playlist is empty. Add songs from the Music Library.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {playlist.songs.map((song, index) => (
                        <div
                          key={song.id}
                          className="bg-gray-800 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="font-medium truncate">
                              {index + 1}. {song.title}
                            </p>

                            <p className="text-gray-400 text-sm">
                              {song.artist}
                            </p>
                          </div>

                          <div className="flex gap-2 flex-wrap">
                            <button
                              onClick={() => moveSong(playlist.id, index, -1)}
                              disabled={index === 0}
                              className="bg-gray-700 hover:bg-gray-600 disabled:opacity-30 px-3 py-2 rounded text-sm"
                              title="Move up"
                            >
                              ↑
                            </button>

                            <button
                              onClick={() => moveSong(playlist.id, index, 1)}
                              disabled={index === playlist.songs.length - 1}
                              className="bg-gray-700 hover:bg-gray-600 disabled:opacity-30 px-3 py-2 rounded text-sm"
                              title="Move down"
                            >
                              ↓
                            </button>

                            <button
                              onClick={() => playSong(song)}
                              className="bg-green-600 hover:bg-green-500 px-3 py-2 rounded text-sm"
                            >
                              ▶
                            </button>

                            <button
                              onClick={() => removeSong(playlist.id, song.id)}
                              className="bg-red-600 hover:bg-red-500 px-3 py-2 rounded text-sm"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Responsive Now Playing Bar */}
      <div className="fixed bottom-0 left-0 w-full bg-gray-900 border-t border-gray-700 px-3 py-2 sm:p-4 shadow-lg z-50">

        <div className="max-w-6xl mx-auto flex flex-row justify-between items-center gap-2">

          {/* Song Information */}
          <div className="min-w-0 flex-1">
            <p className="text-green-400 text-xs">
              {currentSong ? 'NOW PLAYING' : 'NOT PLAYING'}
            </p>

            <h3 className="font-semibold text-sm truncate">
              {currentSong ? currentSong.title : 'Select a song'}
            </h3>

            <p className="text-gray-400 text-xs truncate">
              {currentSong ? currentSong.artist : 'Your music player'}
            </p>
          </div>

          {/* Player Controls */}
          <div className="flex items-center gap-3 sm:gap-5 shrink-0">

            <button
              onClick={previousSong}
              disabled={!currentSong}
              className="text-white text-lg disabled:opacity-30"
              title="Previous"
            >
              ⏮
            </button>

            <button
              onClick={togglePlay}
              disabled={songs.length === 0}
              className="bg-green-500 text-black w-9 h-9 rounded-full text-sm font-bold disabled:opacity-30 shrink-0"
              title="Play/Pause"
            >
              {isPlaying ? 'Ⅱ' : '▶'}
            </button>

            <button
              onClick={nextSong}
              disabled={!currentSong}
              className="text-white text-lg disabled:opacity-30"
              title="Next"
            >
              ⏭
            </button>

          </div>

          <div className="hidden sm:block text-gray-400 text-sm min-w-20 text-right">
            {isPlaying ? 'Playing...' : 'Paused'}
          </div>

        </div>
      </div>
    </div>
  )
}

export default App
