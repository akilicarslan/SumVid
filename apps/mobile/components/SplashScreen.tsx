import LottieView from 'lottie-react-native';
import { useEffect, useRef } from 'react';
import { Text, View } from 'react-native';

interface Props {
  onAnimationFinish?: () => void;
}

export default function SplashScreen({ onAnimationFinish }: Props) {
  const animation = useRef<LottieView | null>(null);

  useEffect(() => {
    animation.current?.play();
  }, []);

  return (
    <View className='flex-1 items-center justify-center bg-white'>
      <Text className='font-libre-bold text-6xl p-3'>Sumvid</Text>
      <LottieView
        ref={animation}
        style={{
          width: 200,
          height: 200,
        }}
        source={require('../assets/images/splash_lottie.json')}
        autoPlay
        loop={false}
        onAnimationFinish={onAnimationFinish}
      />
    </View>
  );
}
