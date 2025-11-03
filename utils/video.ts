
export const extractFrameFromVideo = (videoFile: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');

    if (!context) {
      return reject(new Error('Could not create canvas context.'));
    }

    video.src = URL.createObjectURL(videoFile);
    video.muted = true;

    video.onloadeddata = () => {
      video.currentTime = 1; // Seek to 1 second to get a representative frame
    };

    video.onseeked = () => {
      // Set canvas dimensions to video dimensions
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // Draw the video frame to the canvas
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Revoke the object URL to free up memory
      URL.revokeObjectURL(video.src);

      // Get the image data from the canvas as a base64 string
      const frameDataUrl = canvas.toDataURL('image/jpeg', 0.8); // 80% quality
      resolve(frameDataUrl);
    };

    video.onerror = (e) => {
      reject(new Error('Failed to load video file.'));
    };

    // Start loading the video
    video.load();
  });
};
