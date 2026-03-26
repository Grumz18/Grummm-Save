'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Trash2, ExternalLink, Plus, ImagePlus, Upload, Download, X } from 'lucide-react'
import { toast } from '@/hooks/use-toast'

interface Link {
  id: string
  name: string
  url: string
  image: string
  checked: boolean
}

export default function Home() {
  const [links, setLinks] = useState<Link[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('links')
      if (saved) {
        return JSON.parse(saved)
      }
    }
    return []
  })
  const [name, setName] = useState('')
  const [url, setUrl] = useState('')
  const [imageData, setImageData] = useState<string>('')
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Сохранение данных в localStorage
  useEffect(() => {
    localStorage.setItem('links', JSON.stringify(links))
  }, [links])

  // Подсчет непроверенных ссылок
  const uncheckedCount = links.filter(link => !link.checked).length

  // Обработка файла изображения
  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast({
        title: 'Ошибка',
        description: 'Пожалуйста, выберите изображение',
        variant: 'destructive',
      })
      return
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB
      toast({
        title: 'Ошибка',
        description: 'Размер файла не должен превышать 5MB',
        variant: 'destructive',
      })
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      setImageData(e.target?.result as string)
    }
    reader.readAsDataURL(file)
  }

  // Обработка выбора файла через input
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFile(file)
    }
  }

  // Обработка DnD
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const file = e.dataTransfer.files[0]
    if (file) {
      handleFile(file)
    }
  }

  // Удаление выбранного изображения
  const clearImage = () => {
    setImageData('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Скачивание изображения
  const downloadImage = (imageData: string, name: string) => {
    const link = document.createElement('a')
    link.href = imageData
    link.download = `${name.replace(/[^a-z0-9]/gi, '_')}_image.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Добавление новой ссылки
  const addLink = () => {
    if (!name.trim() || !url.trim()) {
      toast({
        title: 'Ошибка',
        description: 'Пожалуйста, заполните имя и ссылку',
        variant: 'destructive',
      })
      return
    }

    if (!imageData) {
      toast({
        title: 'Ошибка',
        description: 'Пожалуйста, загрузите изображение',
        variant: 'destructive',
      })
      return
    }

    const newLink: Link = {
      id: Date.now().toString(),
      name: name.trim(),
      url: url.trim(),
      image: imageData,
      checked: false,
    }

    setLinks([...links, newLink])
    setName('')
    setUrl('')
    setImageData('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    toast({
      title: 'Успешно',
      description: 'Ссылка добавлена',
    })
  }

  // Удаление ссылки
  const deleteLink = (id: string) => {
    setLinks(links.filter(link => link.id !== id))
    toast({
      title: 'Удалено',
      description: 'Ссылка удалена',
    })
  }

  // Переключение чекбокса
  const toggleCheck = (id: string) => {
    setLinks(links.map(link =>
      link.id === id ? { ...link, checked: !link.checked } : link
    ))
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h1 className="text-2xl font-bold">grummm saver</h1>
            <div className="flex items-center gap-2 bg-muted px-4 py-2 rounded-lg">
              <span className="text-sm text-muted-foreground">Непроверенных:</span>
              <span className="text-2xl font-bold text-primary">{uncheckedCount}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Add Link Form */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Добавить ссылку
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Название *</label>
                  <Input
                    placeholder="имя"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Ссылка *</label>
                  <Input
                    placeholder="https://example.com"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                  />
                </div>
              </div>

              {/* Image Upload with DnD */}
              <div>
                <label className="block text-sm font-medium mb-2">Изображение *</label>
                {!imageData ? (
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                      isDragging
                        ? 'border-primary bg-primary/5'
                        : 'border-muted-foreground/25 hover:border-primary hover:bg-muted/50'
                    }`}
                  >
                    <ImagePlus className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-sm font-medium mb-2">
                      Перетащите изображение сюда или нажмите для выбора
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Поддерживаются: PNG, JPG, GIF, WebP (макс. 5MB)
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                  </div>
                ) : (
                  <div className="relative group">
                    <img
                      src={imageData}
                      alt="Preview"
                      className="w-full max-w-md h-auto rounded-lg border"
                    />
                    <Button
                      variant="destructive"
                      size="icon"
                      onClick={clearImage}
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>

              <Button onClick={addLink} className="w-full sm:w-auto">
                <Plus className="w-4 h-4 mr-2" />
                Добавить
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Links List */}
        {links.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              <p className="text-lg">Ссылок пока нет</p>
              <p className="text-sm mt-2">Добавьте первую ссылку выше</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {links.map((link, index) => (
              <Card key={link.id} className={`transition-all ${link.checked ? 'opacity-60' : ''}`}>
                <CardContent className="p-4">
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      {/* Number */}
                      <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 bg-muted rounded-full font-bold text-sm">
                        {index + 1}
                      </div>

                      {/* Checkbox */}
                      <div className="flex-shrink-0">
                        <Checkbox
                          checked={link.checked}
                          onCheckedChange={() => toggleCheck(link.id)}
                        />
                      </div>

                      {/* Name and URL */}
                      <div className="flex-1 min-w-0">
                        <h3 className={`font-semibold text-lg ${link.checked ? 'line-through text-muted-foreground' : ''}`}>
                          {link.name}
                        </h3>
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-muted-foreground hover:text-primary flex items-center gap-1 truncate"
                        >
                          {link.url}
                          <ExternalLink className="w-3 h-3 flex-shrink-0" />
                        </a>
                      </div>

                      {/* Delete Button */}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteLink(link.id)}
                        className="flex-shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>

                    {/* Image with Download Button */}
                    {link.image && (
                      <div className="relative group">
                        <img
                          src={link.image}
                          alt={link.name}
                          className="w-full max-w-md h-auto rounded-lg border cursor-pointer hover:border-primary transition-colors"
                          onClick={() => window.open(link.image, '_blank')}
                        />
                        <Button
                          variant="secondary"
                          size="icon"
                          onClick={() => downloadImage(link.image, link.name)}
                          className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                          title="Скачать изображение"
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t py-4 mt-auto">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          Данные хранятся локально в вашем браузере
        </div>
      </footer>
    </div>
  )
}
