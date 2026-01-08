import React from 'react';

interface BackgroundVideoProps {
  active: boolean;
}

export const BackgroundVideo: React.FC<BackgroundVideoProps> = ({ active }) => {
  if (!active) return null;

  return (
    <>
      <video
        autoPlay
        loop
        muted
        playsInline
        className="video-bg"
      >
        <source src="https://storage.googleapis.com/jerseyswap/uploads/dark_clouds_with_lightning.mp4" type="video/mp4" />
        <source src="https://cdn.pixabay.com/video/2021/08/04/83911-584742749_large.mp4" type="video/mp4" />
      </video>
      <div className="video-overlay" />
    </>
  );
};
