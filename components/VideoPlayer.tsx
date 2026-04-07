import React from 'react';

interface VideoPlayerProps {
    src: string;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ src }) => {
    if (!src) return null;

    return (
        <div className="my-6">
            <video
                controls
                src={src}
                className="w-full rounded-lg shadow-md border border-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-indigo-500"
                aria-label="Video preview"
            >
                Your browser does not support the video tag.
            </video>
        </div>
    );
};

export default VideoPlayer;
