import React from 'react';
import ReactPlayer from 'react-player';


const TestPlayer = () => {
  // const testUrl = "https://www.youtube.com/watch?v=dQw4w9WgXcQ"; // or try .mp4

  return (
    <div className="w-full max-w-4xl mx-auto">
      <video
        controls
        width="100%"
        className="rounded-lg"
      >
        <source src="https://www.w3schools.com/html/mov_bbb.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>
    </div>
  );
};

export default TestPlayer;
