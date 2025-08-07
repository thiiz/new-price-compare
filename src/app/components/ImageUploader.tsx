'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Image as ImageIcon, X, Clipboard } from 'lucide-react';
import { cn, validateImageFile, compressImage, getImageFromClipboard } from '@/lib/utils';
import { ImageUploadState } from '../../../types';

interface ImageUploaderProps {
  onImageSelect: (imageData: string, file: File) => void;
  uploadState: ImageUploadState;
  onClear: () => void;
}

export default function ImageUploader({
  onImageSelect,
  uploadState,
  onClear
}: ImageUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    const validation = validateImageFile(file);
    if (!validation.isValid) {
      alert(validation.error);
      return;
    }

    try {
      const compressedData = await compressImage(file);
      onImageSelect(compressedData, file);
    } catch (error) {
      console.error('Erro ao processar imagem:', error);
      alert('Erro ao processar a imagem. Tente novamente.');
    }
  }, [onImageSelect]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      handleFile(acceptedFiles[0]);
    }
  }, [handleFile]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    multiple: false,
    onDragEnter: () => setDragActive(true),
    onDragLeave: () => setDragActive(false),
  });

  const handlePaste = useCallback(async () => {
    try {
      const file = await getImageFromClipboard();
      if (file) {
        handleFile(file);
      } else {
        alert('Nenhuma imagem encontrada na área de transferência.');
      }
    } catch (error) {
      console.error('Erro ao colar imagem:', error);
      alert('Erro ao colar imagem. Verifique se há uma imagem copiada.');
    }
  }, [handleFile]);

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key === 'v') {
        event.preventDefault();
        handlePaste();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handlePaste]);

  if (uploadState.preview) {
    return (
      <div className="relative">
        <div className="relative rounded-lg overflow-hidden border-2 border-gray-200">
          <img
            src={uploadState.preview}
            alt="Preview"
            className="w-full h-64 object-cover"
          />
          <button
            onClick={onClear}
            className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
            title="Remover imagem"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {uploadState.file && (
          <p className="mt-2 text-sm text-gray-600">
            {uploadState.file.name} ({Math.round(uploadState.file.size / 1024)} KB)
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={cn(
          'border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all duration-200',
          isDragActive || dragActive
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 hover:border-gray-400',
          uploadState.isUploading && 'pointer-events-none opacity-50'
        )}
      >
        <input {...getInputProps()} />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="flex flex-col items-center gap-4">
          <div className="p-4 bg-gray-100 rounded-full">
            <Upload className="h-8 w-8 text-gray-600" />
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Envie uma foto do produto
            </h3>
            <p className="text-gray-600 mb-4">
              Arraste e solte uma imagem aqui, ou clique para selecionar
            </p>
            <p className="text-sm text-gray-500">
              Suporta JPG, PNG, WebP até 10MB
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleFileSelect();
              }}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <ImageIcon className="h-4 w-4" />
              Selecionar Arquivo
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handlePaste();
              }}
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              <Clipboard className="h-4 w-4" />
              Colar (Ctrl+V)
            </button>
          </div>
        </div>
      </div>

      {uploadState.error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700 text-sm">{uploadState.error}</p>
        </div>
      )}
    </div>
  );
}
