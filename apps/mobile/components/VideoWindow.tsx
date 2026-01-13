import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import YoutubeIframe, { getYoutubeMeta } from 'react-native-youtube-iframe';

interface VideoWindowProps {
  url: string;
  setVideoTitle: (title: string) => void;
  setThumbnailURL: (url: string) => void;
}

const VideoWindow: React.FC<VideoWindowProps> = ({
  url,
  setVideoTitle,
  setThumbnailURL,
}) => {
  const [playing, setPlaying] = useState(false);

  const onStateChange = useCallback((state: string) => {
    if (state === 'ended') {
      setPlaying(false);
    }
  }, []);

  // Extract video ID from YouTube URL
  const getYoutubeVideoId = (url?: string) => {
    if (!url) return null;

    const regExp =
      /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);

    return match && match[2].length === 11 ? match[2] : null;
  };

  const videoId = getYoutubeVideoId(url);

  // Add useEffect to handle the async metadata fetch
  useEffect(() => {
    const fetchVideoMeta = async () => {
      if (!videoId) return;

      try {
        const meta = await getYoutubeMeta(videoId);
        setVideoTitle(meta.title);
        setThumbnailURL(meta.thumbnail_url);
      } catch (error) {
        console.error('Error fetching video metadata:', error);
      }
    };

    fetchVideoMeta();
  }, [videoId, setVideoTitle, setThumbnailURL]);

  if (!videoId) return null;

  return (
    <View className='w-[95%] h-[200px] bg-black mx-auto'>
      <YoutubeIframe
        height={'100%'}
        play={playing}
        videoId={videoId}
        onChangeState={onStateChange}
      />
    </View>
  );
};

export default VideoWindow;
