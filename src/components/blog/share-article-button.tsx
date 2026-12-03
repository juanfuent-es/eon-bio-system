'use client'

import { buttonStyles } from '@/components/elements/button'
import { ShareIcon } from '@/components/icons/share-icon'
import { useRef, useState } from 'react'

type Status = 'idle' | 'preparing' | 'ready' | 'done' | 'error'

const labels: Record<Status, string> = {
  idle: 'Compartir',
  preparing: 'Preparando imagen…',
  ready: 'Toca para compartir',
  done: 'Compartir',
  error: 'Compartir',
}

/**
 * Comparte con la hoja nativa del sistema la imagen para historias (`/publicaciones/{slug}/compartir`)
 * junto con el enlace. La imagen se pide al acercar el puntero o enfocar el botón, para que el `share`
 * ocurra dentro del gesto del usuario. Si el navegador no permite compartir archivos, comparte solo el
 * enlace; sin Web Share, descarga la imagen y copia el enlace.
 */
export function ShareArticleButton({ slug, title, url }: { slug: string; title: string; url: string }) {
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')
  const fileRef = useRef<File | null>(null)
  const requestRef = useRef<Promise<File | null> | null>(null)

  function loadImage() {
    requestRef.current ??= fetch(`/publicaciones/${slug}/compartir`)
      .then((response) => (response.ok ? response.blob() : Promise.reject(new Error(String(response.status)))))
      .then((blob) => (fileRef.current = new File([blob], `eon-${slug}.jpg`, { type: 'image/jpeg' })))
      .catch(() => {
        requestRef.current = null
        return null
      })
    return requestRef.current
  }

  async function shareFile(file: File) {
    await navigator.share({ files: [file], title, text: `${title}\n${url}` })
  }

  async function onClick() {
    setMessage('')
    const file = fileRef.current
    const canShareFiles = (candidate: File) => navigator.canShare?.({ files: [candidate] }) ?? false

    try {
      if (file && canShareFiles(file)) {
        await shareFile(file)
        setStatus('done')
        return
      }

      if (!file && typeof navigator.share === 'function') {
        setStatus('preparing')
        const loaded = await loadImage()
        if (loaded && canShareFiles(loaded)) {
          try {
            await shareFile(loaded)
            setStatus('done')
          } catch (error) {
            // Safari puede rechazar el share si la imagen tardó en llegar: el siguiente toque ya la tiene lista.
            if (error instanceof DOMException && error.name === 'NotAllowedError') setStatus('ready')
            else throw error
          }
          return
        }
      }

      if (typeof navigator.share === 'function') {
        await navigator.share({ title, url })
        setStatus('done')
        return
      }

      const loaded = file ?? (await loadImage())
      if (loaded) {
        const link = document.createElement('a')
        link.href = URL.createObjectURL(loaded)
        link.download = loaded.name
        link.click()
        setTimeout(() => URL.revokeObjectURL(link.href), 1000)
      }
      await navigator.clipboard?.writeText(url).catch(() => undefined)
      setMessage(loaded ? 'Descargamos la imagen y copiamos el enlace.' : 'Copiamos el enlace.')
      setStatus('done')
    } catch (error) {
      // Cerrar la hoja de compartir no es un error.
      if (error instanceof DOMException && error.name === 'AbortError') setStatus('idle')
      else {
        setStatus('error')
        setMessage('No pudimos compartir. Intenta de nuevo.')
      }
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <button
        type="button"
        onClick={onClick}
        onPointerEnter={loadImage}
        onTouchStart={loadImage}
        onFocus={loadImage}
        disabled={status === 'preparing'}
        className={`${buttonStyles('secondary')} cursor-pointer disabled:cursor-wait`}
      >
        <ShareIcon />
        {labels[status]}
      </button>
      <p role="status" className="text-sm/6 text-green-700 empty:hidden">
        {message}
      </p>
    </div>
  )
}
