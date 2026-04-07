import React, { useState, useRef } from 'react';
import VideoIcon from './icons/VideoIcon';

interface FileUploadProps {
    onFileSelect: (file: File | null) => void;
    disabled: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, disabled }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [fileName, setFileName] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (!disabled) setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };
    
    const processFile = (file: File | null) => {
        if (file && file.type.startsWith('video/')) {
            setFileName(file.name);
            onFileSelect(file);
        } else {
            setFileName(null);
            onFileSelect(null);
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (disabled) return;
        
        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
            processFile(files[0]);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            processFile(files[0]);
        }
    };

    const handleClick = () => {
        if (!disabled) {
            fileInputRef.current?.click();
        }
    };

    return (
        <div 
            onClick={handleClick}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg transition-colors duration-300
                ${isDragging ? 'border-indigo-400 bg-slate-700' : 'border-slate-600 hover:border-indigo-500 hover:bg-slate-700/50'}
                ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}
            `}
        >
            <input 
                type="file" 
                ref={fileInputRef}
                className="hidden"
                accept="video/*"
                onChange={handleChange}
                disabled={disabled}
            />
            <VideoIcon className="w-12 h-12 text-slate-500 mb-4" />
            {fileName ? (
                 <p className="text-center text-sm text-slate-300">
                    Selected: <span className="font-semibold text-indigo-400">{fileName}</span>
                </p>
            ) : (
                <p className="text-center text-sm text-slate-400">
                    <span className="font-semibold text-indigo-400">Click to upload</span> or drag and drop a video file.
                </p>
            )}
        </div>
    );
};

export default FileUpload;
